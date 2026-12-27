import compression from 'compression';
import express from 'express';
import helmet from 'helmet';
import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { findProblemById, JUDGE_PROBLEMS } from './src/data/judgeProblems.ts';
import { normalizeOutput, runCSharpCode } from './src/engine/csharpRunner.ts';
import type { JudgeCaseResult, JudgeRunResponse, JudgeVerdict, LanguageId } from './src/types.ts';

const execFileAsync = promisify(execFile);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MAX_SOURCE_LENGTH = 20_000;
const MAX_STDIN_LENGTH = 10_000;
const EXEC_TIMEOUT_MS = 2500;
const MAX_BUFFER_BYTES = 64 * 1024;

// Sliding-window per-IP rate limiter for judge execution routes
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 30;
const ipHits = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const cutoff = now - RATE_LIMIT_WINDOW_MS;
  const recent = (ipHits.get(ip) ?? []).filter((ts) => ts > cutoff);
  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    ipHits.set(ip, recent);
    return true;
  }
  recent.push(now);
  ipHits.set(ip, recent);
  if (ipHits.size > 5000) {
    for (const [k, list] of ipHits.entries()) {
      if (list.length === 0 || list[list.length - 1] <= cutoff) {
        ipHits.delete(k);
      }
    }
  }
  return false;
}

const ALLOWED_C_HEADERS = new Set([
  'stdio.h',
  'stdlib.h',
  'string.h',
  'stdint.h',
  'stdbool.h',
  'math.h',
  'limits.h',
  'ctype.h',
  'stddef.h',
  'inttypes.h',
  'float.h',
]);

const PYTHON_FORBIDDEN = [
  /\bimport\s+os\b/,
  /\bfrom\s+os\b/,
  /\bimportlib\b/,
  /\bsubprocess\b/,
  /\bsocket\b/,
  /\bshutil\b/,
  /\bctypes\b/,
  /\bpathlib\b/,
  /\burllib\b/,
  /\bhttp\b/,
  /\bpty\b/,
  /\bfcntl\b/,
  /\bresource\b/,
  /\bsignal\b/,
  /\b__import__\b/,
  /\b__subclasses__\b/,
  /\b__globals__\b/,
  /\b__builtins__\b/,
  /\bbuiltins\b/,
  /\bgetattr\s*\(/,
  /\bsetattr\s*\(/,
  /\bdelattr\s*\(/,
  /\beval\s*\(/,
  /\bexec\s*\(/,
  /\bcompile\s*\(/,
  /\bopen\s*\(/,
  /\bbreakpoint\s*\(/,
];

const C_FORBIDDEN = [
  /\bsystem\s*\(/,
  /\bpopen\s*\(/,
  /\bfork\s*\(/,
  /\bexec[lv][a-z]*\s*\(/,
  /\bsocket\s*\(/,
  /\bfopen\s*\(/,
  /\bfreopen\s*\(/,
  /\bremove\s*\(/,
  /\bunlink\s*\(/,
  /\brename\s*\(/,
  /\b__asm\b/,
  /\basm\s*\(/,
  /\b__FILE__\b/,
  /#\s*include\s*"/,
  /#\s*embed\b/,
];

function checkStaticSafety(language: LanguageId, source: string): string | null {
  if (language === 'python') {
    for (const pattern of PYTHON_FORBIDDEN) {
      if (pattern.test(source)) {
        return 'Security policy blocked a restricted system, reflection, or file I/O call in Python submission.';
      }
    }
  } else if (language === 'c') {
    for (const pattern of C_FORBIDDEN) {
      if (pattern.test(source)) {
        return 'Security policy blocked a restricted system, preprocessor, or file I/O directive in C submission.';
      }
    }
    // Enforce strict standard header allowlist so gcc cannot disclose arbitrary filesystem paths
    const includeMatches = source.matchAll(/#\s*include\s*<([^>\n]+)>/g);
    for (const match of includeMatches) {
      const header = match[1].trim();
      if (header.includes('..') || header.includes('/') || header.includes('\\') || !ALLOWED_C_HEADERS.has(header)) {
        return `Security policy blocked non-standard C header <${header}>. Use ISO C standard headers only.`;
      }
    }
  }
  return null;
}

interface SingleRunOutcome {
  stdout: string;
  stderr: string;
  runtimeMs: number;
  timedOut: boolean;
  compileError?: string;
}

async function runPythonTest(
  scriptPath: string,
  tmpDir: string,
  stdin: string
): Promise<SingleRunOutcome> {
  const start = Date.now();
  return new Promise((resolve) => {
    const child = execFile(
      'python3',
      ['-I', scriptPath],
      {
        cwd: tmpDir,
        timeout: EXEC_TIMEOUT_MS,
        maxBuffer: MAX_BUFFER_BYTES,
        env: { PATH: '/usr/bin:/bin', HOME: tmpDir },
      },
      (error, stdout, stderr) => {
        const runtimeMs = Math.max(1, Date.now() - start);
        if (error) {
          const timedOut = Boolean((error as NodeJS.ErrnoException & { killed?: boolean }).killed);
          resolve({
            stdout: String(stdout ?? ''),
            stderr: String(stderr ?? error.message),
            runtimeMs,
            timedOut,
          });
          return;
        }
        resolve({
          stdout: String(stdout ?? ''),
          stderr: String(stderr ?? ''),
          runtimeMs,
          timedOut: false,
        });
      }
    );
    child.stdin?.end(stdin);
  });
}

async function runBinaryTest(
  binaryPath: string,
  tmpDir: string,
  stdin: string
): Promise<SingleRunOutcome> {
  const start = Date.now();
  return new Promise((resolve) => {
    const child = execFile(
      binaryPath,
      [],
      {
        cwd: tmpDir,
        timeout: EXEC_TIMEOUT_MS,
        maxBuffer: MAX_BUFFER_BYTES,
        env: { PATH: '/usr/bin:/bin', HOME: tmpDir },
      },
      (error, stdout, stderr) => {
        const runtimeMs = Math.max(1, Date.now() - start);
        if (error) {
          const timedOut = Boolean((error as NodeJS.ErrnoException & { killed?: boolean }).killed);
          resolve({
            stdout: String(stdout ?? ''),
            stderr: String(stderr ?? error.message),
            runtimeMs,
            timedOut,
          });
          return;
        }
        resolve({
          stdout: String(stdout ?? ''),
          stderr: String(stderr ?? ''),
          runtimeMs,
          timedOut: false,
        });
      }
    );
    child.stdin?.end(stdin);
  });
}

async function prepareAndRunBatch(
  language: LanguageId,
  source: string,
  inputs: string[]
): Promise<{ compileError?: string; outcomes: SingleRunOutcome[] }> {
  const safetyError = checkStaticSafety(language, source);
  if (safetyError) {
    return { compileError: safetyError, outcomes: [] };
  }

  if (language === 'csharp') {
    const outcomes: SingleRunOutcome[] = [];
    for (const stdin of inputs) {
      const res = runCSharpCode(source, stdin, 1500);
      if (res.compileError) {
        return { compileError: res.compileError, outcomes: [] };
      }
      outcomes.push({
        stdout: res.stdout,
        stderr: res.stderr,
        runtimeMs: res.runtimeMs,
        timedOut: Boolean(res.timedOut),
      });
    }
    return { outcomes };
  }

  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'axiom-oj-'));
  try {
    if (language === 'python') {
      const scriptPath = path.resolve(tmpDir, 'solution.py');
      if (!scriptPath.startsWith(tmpDir + path.sep)) {
        throw new Error('Invalid execution path');
      }
      await fs.writeFile(scriptPath, source, 'utf8');

      try {
        await execFileAsync('python3', ['-I', '-m', 'py_compile', scriptPath], {
          cwd: tmpDir,
          timeout: 2000,
          env: { PATH: '/usr/bin:/bin', HOME: tmpDir },
        });
      } catch (err) {
        const msg =
          err && typeof err === 'object' && 'stderr' in err
            ? String((err as { stderr?: string }).stderr)
            : 'Python syntax error';
        return { compileError: msg.replaceAll(scriptPath, 'solution.py').trim(), outcomes: [] };
      }

      const outcomes: SingleRunOutcome[] = [];
      for (const stdin of inputs) {
        outcomes.push(await runPythonTest(scriptPath, tmpDir, stdin));
      }
      return { outcomes };
    }

    // ISO C17 compilation + execution
    const srcPath = path.resolve(tmpDir, 'solution.c');
    const binPath = path.resolve(tmpDir, 'solution');
    if (!srcPath.startsWith(tmpDir + path.sep) || !binPath.startsWith(tmpDir + path.sep)) {
      throw new Error('Invalid execution path');
    }
    await fs.writeFile(srcPath, source, 'utf8');

    try {
      await execFileAsync('gcc', ['-O2', '-std=c17', '-Wall', srcPath, '-o', binPath, '-lm'], {
        cwd: tmpDir,
        timeout: 4000,
        maxBuffer: MAX_BUFFER_BYTES,
        env: { PATH: '/usr/bin:/bin', HOME: tmpDir },
      });
    } catch (err) {
      const msg =
        err && typeof err === 'object' && 'stderr' in err
          ? String((err as { stderr?: string }).stderr)
          : 'C compilation failed';
      return { compileError: msg.replaceAll(srcPath, 'solution.c').trim(), outcomes: [] };
    }

    const outcomes: SingleRunOutcome[] = [];
    for (const stdin of inputs) {
      outcomes.push(await runBinaryTest(binPath, tmpDir, stdin));
    }
    return { outcomes };
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => undefined);
  }
}

/* ==========================================================================
   KNOWN APP ROUTES & SEMANTIC SSR SHELL (Fixes AI-Crawler Empty Shell & Soft 404)
   ========================================================================== */
interface RouteSeoMeta {
  title: string;
  description: string;
  heading: string;
  lead: string;
}

function matchAppRoute(pathname: string): RouteSeoMeta | null {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/') {
    return {
      title: 'Axiom CS Studio — Interactive Algorithm Visualizer, PRIMM Curriculum & Online Judge',
      description:
        'Master data structures, algorithms, ISO C17, C#/.NET, and Python through active prediction visualizers, a real multi-language online judge, and FSRS-6 spaced repetition.',
      heading: 'Build algorithmic intuition you can prove.',
      lead: 'Predict algorithm branches, inspect synced Python/C17/C# memory execution, and pass real test suites in one distraction-free engineering studio.',
    };
  }
  if (clean === '/learn' || clean.startsWith('/learn/')) {
    return {
      title: 'PRIMM Mastery Curriculum — Axiom CS Studio',
      description:
        'Structured PRIMM curriculum tracks for Algorithms & Data Structures, ISO C17 Systems, C# & .NET Engineering, and Python Mastery.',
      heading: 'PRIMM Mastery Curriculum',
      lead: 'Predict, Run, Investigate, Modify, and Make across four progressive computer science tracks.',
    };
  }
  if (clean === '/visualizer' || clean.startsWith('/visualizer/')) {
    return {
      title: 'Interactive Algorithm Visualizer — Axiom CS Studio',
      description:
        'Active Naps Level 3–5 algorithm trace studio with Guided Prediction, adversarial datasets, colorblind-safe patterns, and synced Python, C17, and C# code.',
      heading: 'Algorithm Trace & Prediction Visualizer',
      lead: 'Step through Quick Sort, Merge Sort, Binary Search, Two Pointers, Linked Lists, BST, Dijkstra, BFS, and 0/1 Knapsack with live invariant verification.',
    };
  }
  if (clean === '/judge' || clean.startsWith('/judge/')) {
    const slug = clean.startsWith('/judge/') ? clean.slice('/judge/'.length) : '';
    const prob = slug ? findProblemById(slug) : undefined;
    if (slug && !prob) return null;
    return {
      title: prob
        ? `${prob.title} — Online Judge — Axiom CS Studio`
        : 'Multi-Language Online Judge — Axiom CS Studio',
      description: prob
        ? `${prob.statement.slice(0, 155)} Solve in Python, C17, or C# with live compiler verdicts.`
        : `Solve ${JUDGE_PROBLEMS.length} algorithmic problems across 9 topics with real Python 3, GCC C17, and isolated C# grading.`,
      heading: prob ? prob.title : 'Multi-Language Online Judge',
      lead: prob
        ? prob.statement
        : 'Write and grade Python, C17, and C# solutions against visible and hidden test suites with instant diff diagnostics.',
    };
  }
  if (clean === '/dashboard') {
    return {
      title: 'Mastery Dashboard & FSRS-6 Recall — Axiom CS Studio',
      description:
        'Track completed lessons, daily coding streaks, earned mastery badges, and FSRS-6 spaced-repetition retention curves.',
      heading: 'Mastery Dashboard & FSRS-6 Recall',
      lead: 'Monitor cross-track progress, review due cards with FSRS-6 stability scheduling, and manage your cloud-synced learner profile.',
    };
  }
  return null;
}

function escapeHtml(input: string): string {
  return input
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function renderSsrHtmlShell(template: string, meta: RouteSeoMeta): string {
  const ssrOutlet = `
    <div data-ssr-shell="true" style="max-width:1120px;margin:0 auto;padding:32px 24px;font-family:system-ui,-apple-system,sans-serif">
      <header style="display:flex;justify-content:space-between;align-items:center;padding-bottom:20px;border-bottom:1px solid #2b2f3c">
        <a href="/" style="font-weight:700;text-decoration:none;color:inherit">Axiom CS Studio</a>
        <nav aria-label="Primary">
          <a href="/" style="margin-right:16px;color:inherit">Home</a>
          <a href="/learn" style="margin-right:16px;color:inherit">Curriculum</a>
          <a href="/visualizer" style="margin-right:16px;color:inherit">Visualizer</a>
          <a href="/judge" style="margin-right:16px;color:inherit">Online Judge</a>
          <a href="/dashboard" style="color:inherit">Dashboard</a>
        </nav>
      </header>
      <main style="padding:48px 0">
        <h1>${escapeHtml(meta.heading)}</h1>
        <p>${escapeHtml(meta.lead)}</p>
      </main>
    </div>
  `.trim();

  return template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(meta.title)}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
      `<meta name="description" content="${escapeHtml(meta.description)}" />`
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:title" content="${escapeHtml(meta.title)}" />`
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:description" content="${escapeHtml(meta.description)}" />`
    )
    .replace('<!--SSR_OUTLET-->', ssrOutlet);
}

function render404Html(pathname: string): string {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>404 Not Found — Axiom CS Studio</title>
  </head>
  <body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#0e1017;color:#f3f4f8;font-family:system-ui,-apple-system,sans-serif;padding:24px">
    <main style="max-width:480px;border:1px solid #2b2f3c;border-radius:16px;padding:32px;background:#161923">
      <p style="margin:0 0 8px;font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#9ea6bd">HTTP 404</p>
      <h1 style="margin:0 0 12px;font-size:24px">Page not found</h1>
      <p style="margin:0 0 24px;color:#c2c8da;line-height:1.5">No workspace route matches <code>${escapeHtml(pathname)}</code>.</p>
      <a href="/" style="display:inline-block;padding:10px 16px;border-radius:8px;background:#445ce6;color:#fff;text-decoration:none;font-weight:600">Return to Axiom CS Studio</a>
    </main>
  </body>
</html>`;
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Security headers (frameguard & restrictive CSP disabled to preserve AI Studio iframe preview)
  app.use(
    helmet({
      frameguard: false,
      contentSecurityPolicy: false,
      crossOriginEmbedderPolicy: false,
    })
  );
  app.use(compression());
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({ status: 'ok', service: 'axiom-cs-studio' });
  });

  app.post('/api/judge/run', async (req, res) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (isRateLimited(clientIp)) {
      res.setHeader('Retry-After', '60');
      res.status(429).json({ error: 'Rate limit exceeded. Please wait before running more submissions.' });
      return;
    }

    const { problemId, language, source, sampleOnly } = req.body ?? {};
    if (
      typeof problemId !== 'string' ||
      typeof source !== 'string' ||
      !['python', 'c', 'csharp'].includes(language)
    ) {
      res.status(400).json({ error: 'Invalid submission payload.' });
      return;
    }

    if (source.length === 0 || source.length > MAX_SOURCE_LENGTH) {
      res.status(400).json({ error: 'Source code must be between 1 and 20,000 characters.' });
      return;
    }

    const problem = findProblemById(problemId);
    if (!problem) {
      res.status(404).json({ error: 'Problem not found.' });
      return;
    }

    const cases = sampleOnly
      ? problem.testCases.filter((tc) => !tc.hidden)
      : problem.testCases;

    const batch = await prepareAndRunBatch(
      language as LanguageId,
      source,
      cases.map((c) => c.input)
    );

    if (batch.compileError) {
      const response: JudgeRunResponse = {
        verdict: 'Compilation Error',
        passedCount: 0,
        totalCount: cases.length,
        runtimeMs: 0,
        compileError: batch.compileError,
        results: [],
      };
      res.json(response);
      return;
    }

    let passedCount = 0;
    let totalRuntime = 0;
    let verdict: JudgeVerdict = 'Accepted';

    const results: JudgeCaseResult[] = cases.map((tc, index) => {
      const outcome = batch.outcomes[index];
      totalRuntime += outcome.runtimeMs;

      const expectedNorm = normalizeOutput(tc.expectedOutput);
      const actualNorm = normalizeOutput(outcome.stdout);

      let passed = false;
      let errText: string | undefined;

      if (outcome.timedOut) {
        if (verdict === 'Accepted') verdict = 'Time Limit Exceeded';
        errText = 'Execution exceeded time limit (2.5s).';
      } else if (outcome.stderr.trim().length > 0 && actualNorm !== expectedNorm) {
        if (verdict === 'Accepted') verdict = 'Runtime Error';
        errText = outcome.stderr.trim().slice(0, 400);
      } else if (actualNorm === expectedNorm) {
        passed = true;
        passedCount++;
      } else {
        if (verdict === 'Accepted') verdict = 'Wrong Answer';
      }

      return {
        testCaseId: tc.id,
        passed,
        hidden: tc.hidden,
        input: tc.hidden ? '(Hidden test case)' : tc.input,
        expectedOutput: tc.hidden ? '(Hidden)' : tc.expectedOutput,
        actualOutput: tc.hidden && !passed ? '(Output differs on hidden test)' : outcome.stdout.trim(),
        runtimeMs: outcome.runtimeMs,
        error: errText,
      };
    });

    const response: JudgeRunResponse = {
      verdict,
      passedCount,
      totalCount: cases.length,
      runtimeMs: Math.round(totalRuntime / Math.max(1, cases.length)),
      results,
    };

    res.json(response);
  });

  app.post('/api/judge/playground', async (req, res) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (isRateLimited(clientIp)) {
      res.setHeader('Retry-After', '60');
      res.status(429).json({ error: 'Rate limit exceeded. Please wait before running more code.' });
      return;
    }

    const { language, source, stdin } = req.body ?? {};
    if (typeof source !== 'string' || !['python', 'c', 'csharp'].includes(language)) {
      res.status(400).json({ error: 'Invalid playground request.' });
      return;
    }
    const cleanStdin = typeof stdin === 'string' ? stdin.slice(0, MAX_STDIN_LENGTH) : '';
    if (source.length === 0 || source.length > MAX_SOURCE_LENGTH) {
      res.status(400).json({ error: 'Source length out of bounds.' });
      return;
    }

    const batch = await prepareAndRunBatch(language as LanguageId, source, [cleanStdin]);
    if (batch.compileError) {
      res.json({ ok: false, compileError: batch.compileError, stdout: '', stderr: '', runtimeMs: 0 });
      return;
    }
    const out = batch.outcomes[0];
    res.json({
      ok: !out.timedOut && !out.stderr.trim(),
      stdout: out.stdout,
      stderr: out.timedOut ? 'Time Limit Exceeded (2.5s)' : out.stderr,
      runtimeMs: out.runtimeMs,
    });
  });

  // Explicit 404 for unknown API paths
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);

    app.use('*', async (req, res, next) => {
      try {
        const pathname = req.path || '/';
        const meta = matchAppRoute(pathname);
        if (!meta) {
          res.status(404).setHeader('Content-Type', 'text/html; charset=utf-8').send(render404Html(pathname));
          return;
        }
        const rawTemplate = await fs.readFile(path.resolve(__dirname, 'index.html'), 'utf8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, rawTemplate);
        const html = renderSsrHtmlShell(transformed, meta);
        res.status(200).setHeader('Content-Type', 'text/html; charset=utf-8').setHeader('Cache-Control', 'no-cache').send(html);
      } catch (err) {
        next(err);
      }
    });
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    const indexTemplate = await fs.readFile(path.resolve(distDir, 'index.html'), 'utf8');

    // Tiered caching: hashed /assets/* are immutable for 1 year
    app.use(
      '/assets',
      express.static(path.resolve(distDir, 'assets'), {
        maxAge: '1y',
        immutable: true,
      })
    );
    app.use(
      express.static(distDir, {
        index: false,
        maxAge: '1h',
      })
    );

    app.get('*', (req, res) => {
      const pathname = req.path || '/';
      const meta = matchAppRoute(pathname);
      if (!meta) {
        res
          .status(404)
          .setHeader('Content-Type', 'text/html; charset=utf-8')
          .setHeader('Cache-Control', 'no-store')
          .send(render404Html(pathname));
        return;
      }
      const html = renderSsrHtmlShell(indexTemplate, meta);
      res
        .status(200)
        .setHeader('Content-Type', 'text/html; charset=utf-8')
        .setHeader('Cache-Control', 'no-cache')
        .send(html);
    });
  }

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Axiom CS Studio server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
