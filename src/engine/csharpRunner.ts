import { execFileSync } from 'node:child_process';

export interface CSharpExecResult {
  stdout: string;
  stderr: string;
  runtimeMs: number;
  compileError?: string;
  timedOut?: boolean;
}

export function normalizeOutput(text: string): string {
  return text
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.trimEnd())
    .join('\n')
    .trim();
}

function stripOuterBoilerplate(source: string): string {
  let code = source.replace(/\r\n/g, '\n');

  // Remove using directives
  code = code.replace(/^\s*using\s+[\w.]+\s*;\s*$/gm, '');

  // Unwrap namespace if present
  code = code.replace(/namespace\s+[\w.]+\s*\{([\s\S]*)\}\s*$/, '$1');

  // Extract class Program body if wrapped in class Program { ... }
  const classMatch = code.match(/(?:public\s+)?(?:static\s+)?class\s+\w+\s*\{([\s\S]*)\}\s*$/);
  if (classMatch) {
    code = classMatch[1];
  }

  return code.trim();
}

export function transpileCSharpToJs(csharpSource: string): string {
  // Strict static blocklist preventing host/prototype/reflection abuse
  const forbidden =
    /\b(process|require|import|globalThis|eval|Function|Buffer|child_process|constructor|__proto__|prototype|Reflect|Proxy|WebAssembly|Worker)\b/;
  if (forbidden.test(csharpSource)) {
    throw new Error('Disallowed identifier detected in C# submission.');
  }

  let body = stripOuterBoilerplate(csharpSource);

  // Convert Main signature to function __Main()
  body = body.replace(
    /(?:public\s+|private\s+|internal\s+)?static\s+(?:void|int)\s+Main\s*\([^)]*\)\s*\{/,
    'function __Main() {'
  );

  // Convert helper static methods: static <retType> Name(params) {
  body = body.replace(
    /(?:public\s+|private\s+|internal\s+)?static\s+[\w<>\[\],\s?]+\s+(\w+)\s*\(([^)]*)\)\s*\{/g,
    (_m, fnName: string, params: string) => {
      const cleanParams = params
        .split(',')
        .map((p) => p.trim())
        .filter(Boolean)
        .map((p) => {
          const parts = p.split(/\s+/);
          return parts[parts.length - 1];
        })
        .join(', ');
      return `function ${fnName}(${cleanParams}) {`;
    }
  );

  // Dictionary.TryGetValue(key, out var val) / out int val
  body = body.replace(
    /(\w+)\.TryGetValue\s*\(\s*([^,]+?)\s*,\s*out\s+(?:var|int|long|double|string|char|bool)\s+(\w+)\s*\)/g,
    '((__t = $1.__tryGet($2)), ($3 = __t.val), __t.ok)'
  );
  // Pre-declare out-variables cleanly when used inside if (...)
  const outVarNames = new Set<string>();
  for (const m of csharpSource.matchAll(
    /\.TryGetValue\s*\([^,]+,\s*out\s+(?:var|int|long|double|string|char|bool)\s+(\w+)\s*\)/g
  )) {
    outVarNames.add(m[1]);
  }
  const outPrelude =
    outVarNames.size > 0
      ? `let __t; ${Array.from(outVarNames)
          .map((n) => `let ${n};`)
          .join(' ')}\n`
      : '';

  // foreach (var x in collection) -> for (let x of collection)
  body = body.replace(
    /foreach\s*\(\s*(?:var|int|long|double|string|char|bool|[\w<>]+)\s+(\w+)\s+in\s+([^)]+)\)/g,
    'for (let $1 of $2)'
  );

  // new List<int>[n] -> Array.from({length: n}, () => new __CSList())
  body = body.replace(
    /new\s+List<[^>]+>\s*\[\s*([^\]]+)\s*\]/g,
    'Array.from({ length: $1 }, () => new __CSList())'
  );

  // new int[n] / new long[n] / new bool[n] / new string[n]
  body = body.replace(/new\s+(?:int|long|double|float)\s*\[\s*([^\]]+)\s*\]/g, 'new Array($1).fill(0)');
  body = body.replace(/new\s+bool\s*\[\s*([^\]]+)\s*\]/g, 'new Array($1).fill(false)');
  body = body.replace(/new\s+string\s*\[\s*([^\]]+)\s*\]/g, 'new Array($1).fill("")');

  // new int[] { 1, 2, 3 } -> [1, 2, 3]
  body = body.replace(/new\s+(?:int|long|double|string|char|bool)\s*\[\s*\]\s*\{([^}]*)\}/g, '[$1]');

  // Collections constructors
  body = body.replace(/new\s+List<[^>]+>\s*\(\s*\)/g, 'new __CSList()');
  body = body.replace(/new\s+Stack<[^>]+>\s*\(\s*\)/g, 'new __CSStack()');
  body = body.replace(/new\s+Queue<[^>]+>\s*\(\s*\)/g, 'new __CSQueue()');
  body = body.replace(/new\s+PriorityQueue<[^>]+>\s*\(\s*\)/g, 'new __CSPriorityQueue()');
  body = body.replace(/new\s+HashSet<[^>]+>\s*\(\s*\)/g, 'new __CSSet()');
  body = body.replace(/new\s+Dictionary<[^>]+>\s*\(\s*\)/g, 'new __CSDict()');

  // Typed local variable declarations
  body = body.replace(
    /\b(?:const\s+)?(?:int|long|double|float|string|char|bool|var|List<[^>]+>|Stack<[^>]+>|Queue<[^>]+>|PriorityQueue<[^>]+>|HashSet<[^>]+>|Dictionary<[^>]+>)(?:\[\])?\s+(\w+)\s*=/g,
    'let $1 ='
  );
  body = body.replace(/\b(?:int|long|double|float|string|char|bool)\s+(\w+)\s*;/g, 'let $1 = 0;');

  // Emulate C# integer division semantics for integer expressions:
  // Handles both `(a + b) / 2` AND `a / b` (without disturbing `//` comments or `/* */`)
  body = body
    .split('\n')
    .map((line) => {
      const commentIdx = line.indexOf('//');
      const codePart = commentIdx >= 0 ? line.slice(0, commentIdx) : line;
      const commentPart = commentIdx >= 0 ? line.slice(commentIdx) : '';
      const fixedCode = codePart.replace(
        /(\([^()\n]+\)|\b[a-zA-Z_]\w*|\b\d+)\s*\/\s*(\([^()\n]+\)|\b[a-zA-Z_]\w*|\b\d+)\b/g,
        'Math.trunc(($1) / ($2))'
      );
      return fixedCode + commentPart;
    })
    .join('\n');

  // C# string interpolation $"..." -> `...` (supports nested quotes inside { ... })
  let interpolated = '';
  for (let i = 0; i < body.length; i++) {
    if (body[i] === '$' && body[i + 1] === '"') {
      interpolated += '`';
      i += 2;
      let braceDepth = 0;
      let inInnerQuote = false;
      while (i < body.length) {
        const ch = body[i];
        if (braceDepth === 0) {
          if (ch === '"') {
            interpolated += '`';
            break;
          }
          if (ch === '{') {
            braceDepth = 1;
            interpolated += '${';
          } else {
            interpolated += ch;
          }
        } else {
          if (ch === '"' && body[i - 1] !== '\\') {
            inInnerQuote = !inInnerQuote;
            interpolated += ch;
          } else if (!inInnerQuote && ch === '{') {
            braceDepth++;
            interpolated += ch;
          } else if (!inInnerQuote && ch === '}') {
            braceDepth--;
            interpolated += ch;
          } else {
            interpolated += ch;
          }
        }
        i++;
      }
    } else {
      interpolated += body[i];
    }
  }
  body = interpolated;

  // Common C# APIs mapped to runtime helpers
  body = body.replace(/\bint\.Parse\b/g, '__intParse');
  body = body.replace(/\blong\.Parse\b/g, '__intParse');
  body = body.replace(/\bdouble\.Parse\b/g, 'Number');
  body = body.replace(/\bint\.MaxValue\b/g, '2147483647');
  body = body.replace(/\bint\.MinValue\b/g, '-2147483648');
  body = body.replace(/\bMath\.Max\b/g, 'Math.max');
  body = body.replace(/\bMath\.Min\b/g, 'Math.min');
  body = body.replace(/\bMath\.Abs\b/g, 'Math.abs');
  body = body.replace(/\bMath\.Floor\b/g, 'Math.floor');
  body = body.replace(/\bMath\.Ceiling\b/g, 'Math.ceil');
  body = body.replace(/\bMath\.Sqrt\b/g, 'Math.sqrt');
  body = body.replace(/\bArray\.Sort\s*\(/g, '__arraySort(');
  body = body.replace(/\bArray\.Reverse\s*\(/g, '__arrayReverse(');
  body = body.replace(/\bstring\.Join\s*\(/g, '__stringJoin(');
  body = body.replace(/\bstring\.IsNullOrEmpty\s*\(/g, '__isNullOrEmpty(');
  body = body.replace(/\.Length\b/g, '.length');
  body = body.replace(/\.Trim\s*\(\s*\)/g, '.trim()');
  body = body.replace(/\.ToLower\s*\(\s*\)/g, '.toLowerCase()');
  body = body.replace(/\.ToUpper\s*\(\s*\)/g, '.toUpperCase()');
  body = body.replace(/\.ToCharArray\s*\(\s*\)/g, '.split("")');
  body = body.replace(/\.Split\s*\(\s*\)/g, '.trim().split(/\\s+/).filter(Boolean)');
  body = body.replace(/\.Split\s*\(\s*'([^']+)'\s*\)/g, '.split("$1")');
  body = body.replace(/\.Select\s*\(/g, '.map(');
  body = body.replace(/\.Where\s*\(/g, '.filter(');
  body = body.replace(/\.ToArray\s*\(\s*\)/g, '.slice()');
  body = body.replace(/\.ToList\s*\(\s*\)/g, '');
  body = body.replace(/\.OrderBy\s*\(([^)]+)\)/g, '.__orderBy($1)');
  body = body.replace(/\.OrderByDescending\s*\(([^)]+)\)/g, '.__orderByDesc($1)');
  body = body.replace(/\.ThenBy\s*\(([^)]+)\)/g, '.__thenBy($1)');
  body = body.replace(/\.ThenByDescending\s*\(([^)]+)\)/g, '.__thenByDesc($1)');
  body = body.replace(/\.Take\s*\(([^)]+)\)/g, '.slice(0, $1)');
  body = body.replace(/\.Sort\s*\(/g, '.sort(');
  body = body.replace(/\.Sum\s*\(\s*\)/g, '.reduce((a, b) => a + b, 0)');
  body = body.replace(/\.Max\s*\(\s*\)/g, '.reduce((a, b) => Math.max(a, b), -Infinity)');
  body = body.replace(/\.Min\s*\(\s*\)/g, '.reduce((a, b) => Math.min(a, b), Infinity)');

  const hasMain = /function\s+__Main\s*\(/.test(body);
  return `${outPrelude}${hasMain ? `${body}\n__Main();` : body}`;
}

/**
 * Isolated subprocess runtime prelude (never shares the Express server V8 heap or env secrets).
 * Executes in a fresh Node worker with --disallow-code-generation-from-strings and stripped env.
 */
const ISOLATED_RUNTIME_PRELUDE = `
const __stdinText = require('node:fs').readFileSync(0, 'utf8').replace(/\\r\\n/g, '\\n');
const __lines = __stdinText.split('\\n');
let __lineCursor = 0;
let __outCount = 0;
const __outChunks = [];

const Console = {
  ReadLine: () => (__lineCursor >= __lines.length ? null : __lines[__lineCursor++]),
  WriteLine: (val = '') => {
    __outChunks.push((val === undefined || val === null ? '' : String(val)) + '\\n');
    if (++__outCount > 5000) throw new Error('Output limit exceeded');
  },
  Write: (val = '') => {
    __outChunks.push(val === undefined || val === null ? '' : String(val));
    if (++__outCount > 5000) throw new Error('Output limit exceeded');
  },
};

class __CSList extends Array {
  Add(v) { this.push(v); }
  get Count() { return this.length; }
  Contains(v) { return this.includes(v); }
  Sort(cmp) {
    if (cmp) super.sort(cmp);
    else super.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  }
}

class __CSStack {
  constructor() { this._items = []; }
  Push(v) { this._items.push(v); }
  Pop() { if (!this._items.length) throw new Error('InvalidOperationException: Stack empty.'); return this._items.pop(); }
  Peek() { if (!this._items.length) throw new Error('InvalidOperationException: Stack empty.'); return this._items[this._items.length - 1]; }
  get Count() { return this._items.length; }
}

class __CSQueue {
  constructor() { this._items = []; }
  Enqueue(v) { this._items.push(v); }
  Dequeue() { if (!this._items.length) throw new Error('InvalidOperationException: Queue empty.'); return this._items.shift(); }
  Peek() { if (!this._items.length) throw new Error('InvalidOperationException: Queue empty.'); return this._items[0]; }
  get Count() { return this._items.length; }
}

class __CSPriorityQueue {
  constructor() { this._heap = []; }
  get Count() { return this._heap.length; }
  Enqueue(element, priority) {
    this._heap.push({ element, priority });
    let idx = this._heap.length - 1;
    while (idx > 0) {
      const parent = (idx - 1) >> 1;
      if (this._heap[parent].priority <= this._heap[idx].priority) break;
      const tmp = this._heap[parent]; this._heap[parent] = this._heap[idx]; this._heap[idx] = tmp;
      idx = parent;
    }
  }
  Peek() {
    if (!this._heap.length) throw new Error('InvalidOperationException: PriorityQueue empty.');
    return this._heap[0].element;
  }
  Dequeue() {
    if (!this._heap.length) throw new Error('InvalidOperationException: PriorityQueue empty.');
    const top = this._heap[0].element;
    const last = this._heap.pop();
    if (this._heap.length > 0) {
      this._heap[0] = last;
      let idx = 0;
      const n = this._heap.length;
      while (true) {
        let best = idx;
        const l = 2 * idx + 1, r = 2 * idx + 2;
        if (l < n && this._heap[l].priority < this._heap[best].priority) best = l;
        if (r < n && this._heap[r].priority < this._heap[best].priority) best = r;
        if (best === idx) break;
        const tmp = this._heap[idx]; this._heap[idx] = this._heap[best]; this._heap[best] = tmp;
        idx = best;
      }
    }
    return top;
  }
}

class __CSSet {
  constructor() { this._s = new Set(); }
  Add(v) { const had = this._s.has(v); this._s.add(v); return !had; }
  Remove(v) { return this._s.delete(v); }
  Contains(v) { return this._s.has(v); }
  get Count() { return this._s.size; }
  [Symbol.iterator]() { return this._s.values(); }
}

function __CSDict() {
  const store = new Map();
  const target = {
    ContainsKey: (k) => store.has(String(k)),
    Add: (k, v) => store.set(String(k), v),
    GetValueOrDefault: (k, defVal = 0) => (store.has(String(k)) ? store.get(String(k)) : defVal),
    __tryGet: (k) => (store.has(String(k)) ? { ok: true, val: store.get(String(k)) } : { ok: false, val: 0 }),
    get Count() { return store.size; },
    get Keys() { return Array.from(store.keys()); },
    get Values() { return Array.from(store.values()); },
    [Symbol.iterator]() {
      return Array.from(store.entries()).map(([Key, Value]) => ({ Key, Value }))[Symbol.iterator]();
    },
  };
  return new Proxy(target, {
    get(t, prop) {
      if (typeof prop === 'symbol') return Reflect.get(t, prop);
      if (prop in t) return Reflect.get(t, prop);
      return store.get(String(prop));
    },
    set(_t, prop, value) {
      store.set(String(prop), value);
      return true;
    },
  });
}

function __intParse(v) {
  const n = parseInt(String(v).trim(), 10);
  if (Number.isNaN(n)) throw new Error("FormatException: Cannot parse '" + v + "' as int.");
  return n;
}
function __arraySort(arr) {
  arr.sort((a, b) => (typeof a === 'number' && typeof b === 'number' ? a - b : String(a).localeCompare(String(b))));
}
function __arrayReverse(arr) { arr.reverse(); }
function __stringJoin(sep, items) { return Array.from(items).join(sep); }
function __isNullOrEmpty(s) { return s === null || s === undefined || String(s).length === 0; }

function __makeOrdered(source, comparators) {
  const sorted = [...source].sort((a, b) => {
    for (const cmp of comparators) {
      const diff = cmp(a, b);
      if (diff !== 0) return diff;
    }
    return 0;
  });
  Object.defineProperty(sorted, '__comparators', { value: comparators, enumerable: false });
  return sorted;
}

Array.prototype.__orderBy = function(fn) {
  const cmp = (a, b) => { const ka = fn(a), kb = fn(b); return ka < kb ? -1 : ka > kb ? 1 : 0; };
  return __makeOrdered(this, [cmp]);
};
Array.prototype.__orderByDesc = function(fn) {
  const cmp = (a, b) => { const ka = fn(a), kb = fn(b); return ka > kb ? -1 : ka < kb ? 1 : 0; };
  return __makeOrdered(this, [cmp]);
};
Array.prototype.__thenBy = function(fn) {
  const prev = this.__comparators || [];
  const cmp = (a, b) => { const ka = fn(a), kb = fn(b); return ka < kb ? -1 : ka > kb ? 1 : 0; };
  return __makeOrdered(this, [...prev, cmp]);
};
Array.prototype.__thenByDesc = function(fn) {
  const prev = this.__comparators || [];
  const cmp = (a, b) => { const ka = fn(a), kb = fn(b); return ka > kb ? -1 : ka < kb ? 1 : 0; };
  return __makeOrdered(this, [...prev, cmp]);
};
`;

/**
 * Executes C# source inside an isolated child Node process (zero node:vm host exposure,
 * zero inherited secrets in env, --disallow-code-generation-from-strings enabled).
 */
export function runCSharpCode(source: string, stdin: string, timeoutMs = 1500): CSharpExecResult {
  const start = Date.now();
  let transpiled: string;
  try {
    transpiled = transpileCSharpToJs(source);
  } catch (err) {
    return {
      stdout: '',
      stderr: '',
      runtimeMs: Date.now() - start,
      compileError: err instanceof Error ? err.message : 'C# compilation error',
    };
  }

  const program = `${ISOLATED_RUNTIME_PRELUDE}\n(function(){\n"use strict";\n${transpiled}\n})();\nprocess.stdout.write(__outChunks.join(''));`;

  try {
    const stdout = execFileSync(
      process.execPath,
      ['--disallow-code-generation-from-strings', '--no-addons', '-e', program],
      {
        input: stdin,
        encoding: 'utf8',
        timeout: timeoutMs,
        maxBuffer: 64 * 1024,
        env: { PATH: '/usr/bin:/bin' },
      }
    );
    return {
      stdout: String(stdout ?? ''),
      stderr: '',
      runtimeMs: Math.max(1, Date.now() - start),
    };
  } catch (err) {
    const e = err as NodeJS.ErrnoException & {
      stdout?: string;
      stderr?: string;
      killed?: boolean;
      signal?: string;
    };
    const stderrText = String(e.stderr ?? e.message ?? '').trim();
    const timedOut = Boolean(e.killed || e.signal === 'SIGTERM' || e.code === 'ETIMEDOUT');
    const isSyntax = stderrText.includes('SyntaxError');
    const cleanErr = stderrText
      .split('\n')
      .filter((line) => !line.includes('[eval]:') && !line.trim().startsWith('at '))
      .join('\n')
      .trim() || stderrText.slice(0, 300);

    return {
      stdout: String(e.stdout ?? ''),
      stderr: isSyntax ? '' : cleanErr,
      compileError: isSyntax ? `C# Syntax Error: ${cleanErr}` : undefined,
      timedOut,
      runtimeMs: Math.max(1, Date.now() - start),
    };
  }
}
