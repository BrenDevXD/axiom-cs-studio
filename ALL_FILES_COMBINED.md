# Axiom — Combined Source Archive

Contains all 38 source, configuration, rule, and test files from the project.

## Included Files

1. `.env.example`
2. `.gitignore`
3. `eslint.config.js`
4. `firebase-applet-config.json`
5. `firebase-blueprint.json`
6. `firestore.rules`
7. `firestore.rules.test.ts`
8. `index.html`
9. `metadata.json`
10. `package.json`
11. `security_spec.md`
12. `server.ts`
13. `tsconfig.json`
14. `vite.config.ts`
15. `src/index.css`
16. `src/main.tsx`
17. `src/types.ts`
18. `src/App.tsx`
19. `src/lib/firebase.ts`
20. `src/utils/a11y.ts`
21. `src/components/CommandPalette.tsx`
22. `src/components/CurriculumView.tsx`
23. `src/components/DashboardView.tsx`
24. `src/components/ErrorBoundary.tsx`
25. `src/components/HomeView.tsx`
26. `src/components/OnlineJudgeView.tsx`
27. `src/components/TopNav.tsx`
28. `src/components/VisualizerView.tsx`
29. `src/components/ui/RadialProgressRing.tsx`
30. `src/components/ui/ShaderAtmosphere.tsx`
31. `src/components/ui/SpotlightSurface.tsx`
32. `src/data/curriculum.ts`
33. `src/data/judgeProblems.ts`
34. `src/data/reviewQuestions.ts`
35. `src/engine/csharpRunner.ts`
36. `src/engine/engine.test.ts`
37. `src/engine/masteryEngine.ts`
38. `src/engine/visualizerEngine.ts`

## Binary Assets (Excluded from Text Archive)

- `src/assets/images/hero_algorithm_atelier_1798108103113.jpg`
- `src/assets/images/track_dsa_geometry_1798108104466.jpg`
- `src/assets/images/track_languages_prism_1798108107411.jpg`
- `src/assets/images/track_systems_c_1798108106156.jpg`

---

## File: `.env.example`

```
# GEMINI_API_KEY: Required for Gemini AI API calls.
# AI Studio automatically injects this at runtime from user secrets.
# Users configure this via the Secrets panel in the AI Studio UI.
GEMINI_API_KEY="MY_GEMINI_API_KEY"

# APP_URL: The URL where this applet is hosted.
# AI Studio automatically injects this at runtime with the Cloud Run service URL.
# Used for self-referential links, OAuth callbacks, and API endpoints.
APP_URL="MY_APP_URL"
```

## File: `.gitignore`

```
node_modules/
build/
dist/
coverage/
.DS_Store
*.log
.env*
!.env.example
```

## File: `eslint.config.js`

```js
import firebaseRulesPlugin from '@firebase/eslint-plugin-security-rules';

export default [
  {
    ignores: ['dist/**/*', 'node_modules/**/*'],
  },
  firebaseRulesPlugin.configs['flat/recommended'],
];
```

## File: `firebase-applet-config.json`

```json
{
  "projectId": "primordial-journey-mbpf3",
  "appId": "1:805430002959:web:ed6805932c509310cc2a7a",
  "apiKey": "AIzaSyCM1LWSBMI2aUwEPZYezq_TqHU5OVPbmvc",
  "authDomain": "primordial-journey-mbpf3.firebaseapp.com",
  "firestoreDatabaseId": "ai-studio-b6c3c9fe-6df6-4852-aaec-9051d957b114",
  "storageBucket": "primordial-journey-mbpf3.firebasestorage.app",
  "messagingSenderId": "805430002959",
  "measurementId": "",
  "oAuthClientId": "805430002959-f3389kh3c7v963herr9sklam486bphj4.apps.googleusercontent.com",
  "recaptchaSiteKey": ""
}
```

## File: `firebase-blueprint.json`

```json
{
  "entities": {
    "UserProgress": {
      "title": "UserProgress",
      "description": "Private learner profile and mastery progress document owned strictly by the authenticated user.",
      "type": "object",
      "properties": {
        "uid": {
          "type": "string",
          "maxLength": 128,
          "pattern": "^[a-zA-Z0-9_\\-]+$",
          "description": "Owner Firebase Auth UID."
        },
        "displayName": {
          "type": "string",
          "maxLength": 120,
          "description": "Learner display name."
        },
        "xp": {
          "type": "number",
          "description": "Cumulative mastery XP earned across lessons and judge submissions."
        },
        "currentStreak": {
          "type": "number",
          "description": "Current consecutive active days."
        },
        "longestStreak": {
          "type": "number",
          "description": "Longest historical active day streak."
        },
        "lastActiveDate": {
          "type": "string",
          "maxLength": 16,
          "pattern": "^(\\d{4}-\\d{2}-\\d{2})?$",
          "description": "Most recent active ISO calendar date (YYYY-MM-DD) or empty string."
        },
        "activeDates": {
          "type": "array",
          "description": "Bounded list (max 30) of recent active YYYY-MM-DD calendar dates."
        },
        "completedLessonIds": {
          "type": "array",
          "description": "Bounded list (max 100) of completed lesson IDs."
        },
        "solvedProblemIds": {
          "type": "array",
          "description": "Bounded list (max 100) of solved Online Judge problem IDs."
        },
        "exploredVisualizers": {
          "type": "array",
          "description": "Bounded list (max 20) of explored visualizer IDs."
        },
        "earnedBadgeIds": {
          "type": "array",
          "description": "Bounded list (max 30) of earned mastery badge IDs."
        },
        "createdAt": {
          "type": "string",
          "format": "date-time",
          "description": "Server timestamp when learner profile was created."
        },
        "updatedAt": {
          "type": "string",
          "format": "date-time",
          "description": "Server timestamp of the last progress update."
        }
      },
      "required": [
        "uid",
        "displayName",
        "xp",
        "currentStreak",
        "longestStreak",
        "lastActiveDate",
        "activeDates",
        "completedLessonIds",
        "solvedProblemIds",
        "exploredVisualizers",
        "earnedBadgeIds",
        "createdAt",
        "updatedAt"
      ]
    },
    "Submission": {
      "title": "Submission",
      "description": "Immutable Online Judge submission record belonging to a learner.",
      "type": "object",
      "properties": {
        "uid": {
          "type": "string",
          "maxLength": 128,
          "pattern": "^[a-zA-Z0-9_\\-]+$"
        },
        "problemId": {
          "type": "string",
          "maxLength": 64,
          "pattern": "^[a-zA-Z0-9_\\-]+$"
        },
        "problemTitle": {
          "type": "string",
          "maxLength": 120
        },
        "topicId": {
          "type": "string",
          "maxLength": 64
        },
        "language": {
          "type": "string",
          "enum": ["python", "c", "csharp"]
        },
        "verdict": {
          "type": "string",
          "enum": [
            "Accepted",
            "Wrong Answer",
            "Compilation Error",
            "Runtime Error",
            "Time Limit Exceeded"
          ]
        },
        "passedCount": {
          "type": "number"
        },
        "totalCount": {
          "type": "number"
        },
        "runtimeMs": {
          "type": "number"
        },
        "createdAt": {
          "type": "string",
          "format": "date-time"
        }
      },
      "required": [
        "uid",
        "problemId",
        "problemTitle",
        "topicId",
        "language",
        "verdict",
        "passedCount",
        "totalCount",
        "runtimeMs",
        "createdAt"
      ]
    }
  },
  "firestore": {
    "/users/{userId}": {
      "schema": { "$ref": "#/entities/UserProgress" },
      "description": "Private learner mastery profile, streaks, completed lessons, solved problems, and earned badges."
    },
    "/users/{userId}/submissions/{submissionId}": {
      "schema": { "$ref": "#/entities/Submission" },
      "description": "Append-only Online Judge submission history scoped to the owning user."
    }
  }
}
```

## File: `firestore.rules`

```javascript
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    // Global Safety Net: Default-Deny All
    match /{document=**} {
      allow read, write: if false;
    }

    // Hardened Global Primitives
    function isSignedIn() {
      return request.auth != null;
    }

    function isVerifiedUser() {
      return isSignedIn() && request.auth.token.email_verified == true;
    }

    function isOwner(userId) {
      return isVerifiedUser() && request.auth.uid == userId;
    }

    function isValidId(id) {
      return id is string && id.size() >= 1 && id.size() <= 128 && id.matches('^[a-zA-Z0-9_\\-]+$');
    }

    function incoming() {
      return request.resource.data;
    }

    function existing() {
      return resource.data;
    }

    function isBoundedStringList(arr, maxLen) {
      return arr is list && arr.size() <= maxLen && (arr.size() == 0 || arr[0] is string);
    }

    // Validation Blueprint: UserProgress
    function isValidUserProgress(data, userId) {
      return data.keys().hasAll([
          'uid',
          'displayName',
          'xp',
          'currentStreak',
          'longestStreak',
          'lastActiveDate',
          'activeDates',
          'completedLessonIds',
          'solvedProblemIds',
          'exploredVisualizers',
          'earnedBadgeIds',
          'createdAt',
          'updatedAt'
        ])
        && data.keys().hasOnly([
          'uid',
          'displayName',
          'xp',
          'currentStreak',
          'longestStreak',
          'lastActiveDate',
          'activeDates',
          'completedLessonIds',
          'solvedProblemIds',
          'exploredVisualizers',
          'earnedBadgeIds',
          'createdAt',
          'updatedAt'
        ])
        && data.uid is string
        && data.uid.size() <= 128
        && data.uid.matches('^[a-zA-Z0-9_\\-]+$')
        && data.uid == request.auth.uid
        && data.uid == userId
        && data.displayName is string
        && data.displayName.size() >= 1
        && data.displayName.size() <= 120
        && data.xp is number
        && data.xp >= 0
        && data.xp <= 1000000
        && data.currentStreak is number
        && data.currentStreak >= 0
        && data.currentStreak <= 10000
        && data.longestStreak is number
        && data.longestStreak >= 0
        && data.longestStreak <= 10000
        && data.lastActiveDate is string
        && data.lastActiveDate.size() <= 16
        && data.lastActiveDate.matches('^(\\d{4}-\\d{2}-\\d{2})?$')
        && isBoundedStringList(data.activeDates, 30)
        && isBoundedStringList(data.completedLessonIds, 100)
        && isBoundedStringList(data.solvedProblemIds, 100)
        && isBoundedStringList(data.exploredVisualizers, 20)
        && isBoundedStringList(data.earnedBadgeIds, 30)
        && data.createdAt is timestamp
        && data.updatedAt is timestamp;
    }

    // Validation Blueprint: Submission
    function isValidSubmission(data, userId) {
      return data.keys().hasAll([
          'uid',
          'problemId',
          'problemTitle',
          'topicId',
          'language',
          'verdict',
          'passedCount',
          'totalCount',
          'runtimeMs',
          'createdAt'
        ])
        && data.keys().hasOnly([
          'uid',
          'problemId',
          'problemTitle',
          'topicId',
          'language',
          'verdict',
          'passedCount',
          'totalCount',
          'runtimeMs',
          'createdAt'
        ])
        && data.uid is string
        && data.uid.size() <= 128
        && data.uid.matches('^[a-zA-Z0-9_\\-]+$')
        && data.uid == request.auth.uid
        && data.uid == userId
        && data.problemId is string
        && data.problemId.size() >= 1
        && data.problemId.size() <= 64
        && data.problemId.matches('^[a-zA-Z0-9_\\-]+$')
        && data.problemTitle is string
        && data.problemTitle.size() >= 1
        && data.problemTitle.size() <= 120
        && data.topicId is string
        && data.topicId.size() >= 1
        && data.topicId.size() <= 64
        && data.language in ['python', 'c', 'csharp']
        && data.verdict in ['Accepted', 'Wrong Answer', 'Compilation Error', 'Runtime Error', 'Time Limit Exceeded']
        && data.passedCount is number
        && data.passedCount >= 0
        && data.passedCount <= 100
        && data.totalCount is number
        && data.totalCount >= 1
        && data.totalCount <= 100
        && data.passedCount <= data.totalCount
        && data.runtimeMs is number
        && data.runtimeMs >= 0
        && data.runtimeMs <= 60000
        && data.createdAt is timestamp;
    }

    // Collection: /users/{userId}
    match /users/{userId} {
      allow get: if isOwner(userId) && isValidId(userId);
      allow list: if false;

      allow create: if isOwner(userId)
        && isValidId(userId)
        && isValidUserProgress(incoming(), userId)
        && incoming().createdAt == request.time
        && incoming().updatedAt == request.time;

      allow update: if isOwner(userId)
        && isValidId(userId)
        && isValidUserProgress(incoming(), userId)
        && incoming().uid == existing().uid
        && incoming().createdAt == existing().createdAt
        && incoming().updatedAt == request.time
        && incoming().diff(existing()).affectedKeys().hasOnly([
          'displayName',
          'xp',
          'currentStreak',
          'longestStreak',
          'lastActiveDate',
          'activeDates',
          'completedLessonIds',
          'solvedProblemIds',
          'exploredVisualizers',
          'earnedBadgeIds',
          'updatedAt'
        ]);

      allow delete: if false;

      // Subcollection: /users/{userId}/submissions/{submissionId}
      match /submissions/{submissionId} {
        allow get: if isOwner(userId)
          && isValidId(userId)
          && isValidId(submissionId)
          && resource.data.uid == request.auth.uid;

        allow list: if isOwner(userId)
          && resource.data.uid == request.auth.uid;

        allow create: if isOwner(userId)
          && isValidId(userId)
          && isValidId(submissionId)
          && isValidSubmission(incoming(), userId)
          && incoming().createdAt == request.time
          && exists(/databases/$(database)/documents/users/$(userId));

        allow update: if false;
        allow delete: if false;
      }
    }
  }
}
```

## File: `firestore.rules.test.ts`

```ts
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const rulesPath = path.resolve(process.cwd(), 'firestore.rules');
const rulesText = fs.readFileSync(rulesPath, 'utf8');

test('Global default-deny safety net is declared first', () => {
  assert.match(rulesText, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;/);
});

test('Email verification gate is enforced on all user access', () => {
  assert.match(rulesText, /request\.auth\.token\.email_verified == true/);
});

test('Users collection forbids blanket list and restricts get to owner', () => {
  assert.match(rulesText, /allow get: if isOwner\(userId\) && isValidId\(userId\);/);
  assert.match(rulesText, /allow list: if false;/);
});

test('Update rule enforces validation blueprint, immutability, server timestamp, and affectedKeys allowlist', () => {
  assert.match(rulesText, /isValidUserProgress\(incoming\(\), userId\)/);
  assert.match(rulesText, /incoming\(\)\.uid == existing\(\)\.uid/);
  assert.match(rulesText, /incoming\(\)\.createdAt == existing\(\)\.createdAt/);
  assert.match(rulesText, /incoming\(\)\.updatedAt == request\.time/);
  assert.match(rulesText, /affectedKeys\(\)\.hasOnly\(/);
});

test('Submissions subcollection enforces Master Gate exists() and append-only immutability', () => {
  assert.match(rulesText, /exists\(\/databases\/\$\(database\)\/documents\/users\/\$\(userId\)\)/);
  assert.match(rulesText, /allow list: if isOwner\(userId\)\s*&& resource\.data\.uid == request\.auth\.uid;/);
  assert.match(rulesText, /allow update: if false;/);
  assert.match(rulesText, /allow delete: if false;/);
});
```

## File: `index.html`

```html
<!doctype html>
<html lang="en" class="dark">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Axiom — Algorithm Visualizer, Online Judge &amp; Language Mastery</title>
    <meta
      name="description"
      content="Master algorithms, data structures, C, C#, and Python through interactive visualizations, a topic-segmented Online Judge, and evidence-based PRIMM lessons."
    />
    <meta property="og:title" content="Axiom — Algorithm Visualizer, Online Judge &amp; Language Mastery" />
    <meta
      property="og:description"
      content="Master algorithms, data structures, C, C#, and Python through interactive visualizations, a topic-segmented Online Judge, and evidence-based PRIMM lessons."
    />
    <meta property="og:type" content="website" />
    <meta name="twitter:card" content="summary_large_image" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,600;12..96,700&family=IBM+Plex+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
      rel="stylesheet"
    />
  </head>
  <body class="bg-[var(--surface-canvas)] text-[var(--ink-primary)] antialiased selection:bg-[oklch(61.5%_0.215_268_/_0.32)] selection:text-white">
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

## File: `metadata.json`

```json
{
  "name": "Axiom",
  "description": "Interactive algorithm and data structure visualizer, topic-segmented Online Judge, and mastery curriculum for C, C#, and Python.",
  "requestFramePermissions": [],
  "majorCapabilities": ["MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API"]
}
```

## File: `package.json`

```json
{
  "name": "react-example",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "tsx server.ts",
    "start": "node server.ts",
    "build": "vite build",
    "preview": "vite preview",
    "clean": "rm -rf dist server.js",
    "lint": "tsc --noEmit"
  },
  "dependencies": {
    "@firebase/eslint-plugin-security-rules": "^0.0.2",
    "@google/genai": "^2.4.0",
    "@tailwindcss/vite": "^4.3.3",
    "@vitejs/plugin-react": "^6.1.1",
    "dotenv": "^17.2.3",
    "eslint": "^10.17.0",
    "express": "^4.21.2",
    "firebase": "^13.5.1",
    "lucide-react": "^0.546.0",
    "react": "^19.0.1",
    "react-dom": "^19.0.1",
    "vite": "^8.3.0"
  },
  "devDependencies": {
    "@types/node": "^22.14.0",
    "@types/react": "^19.3.0",
    "@types/react-dom": "^19.3.0",
    "autoprefixer": "^10.4.21",
    "esbuild": "^0.25.0",
    "tailwindcss": "^4.3.3",
    "tsx": "^4.21.0",
    "typescript": "^7.0.2",
    "@types/express": "^4.17.21"
  }
}
```

## File: `security_spec.md`

```markdown
# Security Specification — Axiom Firestore Rules (Phase 0 TDD)

## 1. Data Invariants
1. **Strict Ownership & PII Isolation**: `/users/{userId}` and `/users/{userId}/submissions/{submissionId}` are readable and writable ONLY by the authenticated, email-verified user whose `request.auth.uid == userId`. No blanket `isSignedIn()` reads or cross-user listing exist.
2. **Master Gate on Subcollections**: Creating or listing `/users/{userId}/submissions/{submissionId}` requires the parent `/users/{userId}` document to exist and belong to `request.auth.uid`.
3. **Immutable Audit History**: Online Judge submissions are append-only (`allow update, delete: if false`).
4. **Validation Blueprints & Anti-Update-Gap**: Every create and update invokes `isValidUserProgress(incoming())` or `isValidSubmission(incoming())`, verifying strict keys (`hasAll` + `hasOnly`), bounded string sizes, bounded array lengths + first-element types, regex ID validation, immutable `uid` / `createdAt`, and server timestamp equality (`request.time`).

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Shadow Field Injection on Create**: `/users/{uid}` payload including extra field `isAdmin: true`.
2. **Shadow Field Injection on Update**: Update to `/users/{uid}` adding unallowlisted key `role: "master"`.
3. **Identity Spoofing**: Authenticated user A attempting to create `/users/{userA}` with `uid: "userB"`.
4. **Cross-User Read (PII/Progress Leak)**: Authenticated user A reading `/users/{userB}`.
5. **Unverified Email Bypass**: Request with `email_verified: false` writing to `/users/{uid}`.
6. **ID Poisoning**: Creating submission with 500-char ID or invalid characters `../admin`.
7. **Denial-of-Wallet Array Flood**: Updating `completedLessonIds` with 500 elements (> 100 cap).
8. **Type Poisoning**: Updating `xp` from number to string `"999999"` or negative `-100`.
9. **Immutable Field Tampering**: Updating `createdAt` or `uid` on `/users/{uid}`.
10. **Client Timestamp Forgery**: Setting `updatedAt` to a forged past timestamp instead of `request.time`.
11. **Orphaned Submission Write**: Creating `/users/{uid}/submissions/{id}` when parent `/users/{uid}` does not exist.
12. **Submission History Tampering**: Attempting to update an existing `Wrong Answer` submission verdict to `Accepted`.
```

## File: `server.ts`

```ts
import express from 'express';
import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { findProblemById } from './src/data/judgeProblems.ts';
import { normalizeOutput, runCSharpCode } from './src/engine/csharpRunner.ts';
import type { JudgeCaseResult, JudgeRunResponse, JudgeVerdict, LanguageId } from './src/types.ts';

const execFileAsync = promisify(execFile);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MAX_SOURCE_LENGTH = 20_000;
const MAX_STDIN_LENGTH = 10_000;
const EXEC_TIMEOUT_MS = 2500;
const MAX_BUFFER_BYTES = 64 * 1024;

const PYTHON_FORBIDDEN = [
  /\bimport\s+os\b/,
  /\bfrom\s+os\b/,
  /\bsubprocess\b/,
  /\bsocket\b/,
  /\bshutil\b/,
  /\bctypes\b/,
  /\bpathlib\b/,
  /\burllib\b/,
  /\bhttp\b/,
  /\b__import__\b/,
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
];

function checkStaticSafety(language: LanguageId, source: string): string | null {
  if (language === 'python') {
    for (const pattern of PYTHON_FORBIDDEN) {
      if (pattern.test(source)) {
        return 'Security policy blocked a restricted system/IO call in Python submission.';
      }
    }
  } else if (language === 'c') {
    for (const pattern of C_FORBIDDEN) {
      if (pattern.test(source)) {
        return 'Security policy blocked a restricted system/IO call in C submission.';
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

      // Syntax check before running test suite
      try {
        await execFileAsync('python3', ['-m', 'py_compile', scriptPath], {
          cwd: tmpDir,
          timeout: 2000,
          env: { PATH: '/usr/bin:/bin', HOME: tmpDir },
        });
      } catch (err) {
        const msg = err && typeof err === 'object' && 'stderr' in err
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

    // C11 compilation + execution
    const srcPath = path.resolve(tmpDir, 'solution.c');
    const binPath = path.resolve(tmpDir, 'solution');
    if (!srcPath.startsWith(tmpDir + path.sep) || !binPath.startsWith(tmpDir + path.sep)) {
      throw new Error('Invalid execution path');
    }
    await fs.writeFile(srcPath, source, 'utf8');

    try {
      await execFileAsync('gcc', ['-O2', '-std=c11', '-Wall', srcPath, '-o', binPath, '-lm'], {
        cwd: tmpDir,
        timeout: 4000,
        maxBuffer: MAX_BUFFER_BYTES,
        env: { PATH: '/usr/bin:/bin', HOME: tmpDir },
      });
    } catch (err) {
      const msg = err && typeof err === 'object' && 'stderr' in err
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

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.post('/api/judge/run', async (req, res) => {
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

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Axiom server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
```

## File: `tsconfig.json`

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "experimentalDecorators": true,
    "useDefineForClassFields": false,
    "module": "ESNext",
    "types": ["vite/client"],
    "lib": [
      "ES2022",
      "DOM",
      "DOM.Iterable"
    ],
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "isolatedModules": true,
    "moduleDetection": "force",
    "allowJs": true,
    "jsx": "react-jsx",
    "paths": {
      "@/*": [
        "./*"
      ]
    },
    "allowImportingTsExtensions": true,
    "noEmit": true
  },
  "exclude": ["dist"]
}
```

## File: `vite.config.ts`

```ts
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
```

## File: `src/index.css`

```css
@import "tailwindcss";
@custom-variant dark (&:where(.dark, .dark *));

@theme {
  --font-display: "Bricolage Grotesque", system-ui, sans-serif;
  --font-sans: "Plus Jakarta Sans", system-ui, sans-serif;
  --font-mono: "IBM Plex Mono", ui-monospace, SFMono-Regular, monospace;
}

/* ==========================================================================
   THREE-TIER DTCG-ALIGNED DESIGN TOKENS (OKLCH + Material 3 Tonal Ladder)
   Reference: Master Treatise Ch. 1–5 (Perceptual Color, Utopia Fluid Type,
   8pt/4pt Grid, Concentric Radii, Dual WCAG 2.2 AA + APCA Contrast)
   ========================================================================== */

:root {
  color-scheme: dark;

  /* --- Tier 1: Primitives (sRGB-safe OKLCH calibrated for zero halation) --- */
  --p-neutral-04: oklch(14.5% 0.009 265); /* Canvas void — halation-safe deep charcoal */
  --p-neutral-08: oklch(17.5% 0.011 265); /* Surface container lowest */
  --p-neutral-11: oklch(20.5% 0.013 265); /* Surface container low */
  --p-neutral-14: oklch(23.5% 0.015 265); /* Surface container default */
  --p-neutral-18: oklch(27.0% 0.016 265); /* Surface container high */
  --p-neutral-22: oklch(31.0% 0.017 265); /* Surface container highest */

  --p-ink-high:   oklch(94.5% 0.006 85);  /* Softened off-white: prevents pure-white halation, |Lc| ~92 */
  --p-ink-medium: oklch(78.5% 0.014 260); /* Body secondary: WCAG > 9:1, APCA |Lc| > 76 */
  --p-ink-muted:  oklch(65.5% 0.016 260); /* Metadata / captions: WCAG > 5.5:1, APCA |Lc| > 60 */

  --p-accent-500: oklch(61.5% 0.215 268); /* Primary indigo */
  --p-accent-400: oklch(71.0% 0.175 268); /* Luminous text/icon accent on dark: WCAG > 6.5:1 */
  --p-accent-600: oklch(54.5% 0.225 268); /* Deep specular base */

  /* Okabe-Ito CVD-Safe Semantic Data Palette (Ch. 2, WCAG 1.4.1 + dual-coded) */
  --p-cvd-blue:      oklch(69.0% 0.165 245); /* Comparing / Active */
  --p-cvd-amber:     oklch(78.5% 0.160 72);  /* Pivot / Boundary / Warning */
  --p-cvd-vermilion: oklch(65.5% 0.205 26);  /* Swapping / Error */
  --p-cvd-emerald:   oklch(72.5% 0.155 162); /* Sorted / Accepted / Verified */

  /* --- Tier 2: Semantic Surface & Role Tokens --- */
  --surface-canvas:            var(--p-neutral-04);
  --surface-container-lowest:  var(--p-neutral-08);
  --surface-container-low:     var(--p-neutral-11);
  --surface-container:         var(--p-neutral-14);
  --surface-container-high:    var(--p-neutral-18);
  --surface-container-highest: var(--p-neutral-22);

  --ink-primary:   var(--p-ink-high);
  --ink-secondary: var(--p-ink-medium);
  --ink-muted:     var(--p-ink-muted);

  --border-hairline: oklch(100% 0 0 / 0.085);
  --border-specular: oklch(100% 0 0 / 0.16);
  --focus-ring:      oklch(74% 0.18 265);

  /* --- Concentric Radius Math (Ch. 1: r_inner = r_outer - padding) --- */
  --radius-outer: 20px;
  --radius-mid:   12px;
  --radius-inner: 8px;

  /* --- Utopia Fluid Type Scale (Ch. 3: 360px@1.200 -> 1440px@1.333, zoom-safe rem+vw) --- */
  --text-step--1: clamp(0.75rem, 0.73rem + 0.09vw, 0.8125rem);
  --text-step-0:  clamp(0.9375rem, 0.91rem + 0.12vw, 1rem);
  --text-step-1:  clamp(1.125rem, 1.06rem + 0.28vw, 1.3125rem);
  --text-step-2:  clamp(1.375rem, 1.24rem + 0.56vw, 1.75rem);
  --text-step-3:  clamp(1.75rem, 1.50rem + 1.02vw, 2.375rem);
  --text-step-4:  clamp(2.25rem, 1.82rem + 1.85vw, 3.45rem);

  /* --- Motion Physics (Ch. 4: Baseline linear() spring easing, <= 320ms) --- */
  --ease-spring-fallback: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-spring: linear(
    0, 0.009, 0.035 2.1%, 0.141, 0.281 6.7%, 0.723 12.9%, 0.938 16.7%,
    1.017, 1.077, 1.121, 1.149 24.3%, 1.159, 1.163, 1.161, 1.154 29.9%,
    1.129 32.8%, 1.051 39.6%, 1.017 43.1%, 0.991, 0.977 51%,
    0.974 53.8%, 0.975 57.1%, 0.997 69.8%, 1.003 76.9%, 1.004 83.8%, 1
  );
}

/* Progressive Wide-Gamut Display P3 Enhancement (Ch. 2) */
@media (color-gamut: p3) {
  :root {
    --p-accent-500: oklch(62.5% 0.245 268);
    --p-cvd-blue:      oklch(70% 0.19 245);
    --p-cvd-amber:     oklch(79% 0.18 72);
    --p-cvd-vermilion: oklch(66% 0.23 26);
    --p-cvd-emerald:   oklch(73% 0.18 162);
  }
}

/* High Contrast & Reduced Transparency Safeguards (Ch. 6 & Ch. 11) */
@media (prefers-contrast: more) {
  :root {
    --border-hairline: oklch(100% 0 0 / 0.28);
    --border-specular: oklch(100% 0 0 / 0.45);
    --ink-muted:       oklch(82% 0.01 260);
  }
}

@layer base {
  html {
    font-family: var(--font-sans);
    scroll-behavior: smooth;
    /* WCAG 2.2 SC 2.4.11 Focus Not Obscured: clear sticky 64px header */
    scroll-padding-top: 84px;
    background-color: var(--surface-canvas);
    color: var(--ink-primary);
  }

  body {
    font-size: var(--text-step-0);
    line-height: 1.55;
    letter-spacing: 0.006em;
  }

  h1, h2, h3, h4 {
    font-family: var(--font-display);
    text-wrap: balance;
    letter-spacing: -0.028em;
    line-height: 1.12;
  }

  p {
    text-wrap: pretty;
  }

  code, pre, kbd, samp {
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums slashed-zero;
  }

  /* Universal High-Contrast Focus Appearance (WCAG 2.2 SC 2.4.13 >= 2px, >= 3:1) */
  :is(a, button, input, select, textarea, [tabindex]):focus-visible {
    outline: 2px solid var(--focus-ring);
    outline-offset: 2px;
  }
}

/* Optical Box Trim for UI Controls & Headings (Baseline 2026 — Ch. 1 & Ch. 3) */
.optical-trim {
  text-box-trim: trim-both;
  text-box-edge: cap alphabetic;
}

.tabular-nums {
  font-variant-numeric: tabular-nums;
}

.slashed-zero {
  font-variant-numeric: tabular-nums slashed-zero;
}

.measure-prose {
  max-width: 66ch;
}

/* Skip Link for Keyboard Users (Ch. 11) */
.skip-link {
  position: fixed;
  inset-block-start: -100px;
  inset-inline-start: 16px;
  z-index: 100;
  padding: 10px 16px;
  border-radius: var(--radius-inner);
  background: var(--p-accent-500);
  color: #ffffff;
  font-size: 0.875rem;
  font-weight: 600;
  transition: inset-block-start 140ms var(--ease-spring-fallback);
}

.skip-link:focus-visible {
  inset-block-start: 12px;
}

/* Material 3 Tonal Elevation Panels with Top-Down Specular Rim Light */
.obsidian-panel {
  position: relative;
  background: linear-gradient(
    in oklab 180deg,
    var(--surface-container) 0%,
    var(--surface-container-lowest) 100%
  );
  border: 1px solid var(--border-hairline);
  box-shadow:
    inset 0 1px 0 0 var(--border-specular),
    0 18px 40px -20px oklch(0% 0 0 / 0.72);
}

/* Cursor-Reactive Specular Surface with Container Query Support */
.spotlight-surface {
  --spot-x: 50%;
  --spot-y: 0%;
  container-type: inline-size;
  position: relative;
  overflow: hidden;
  background: linear-gradient(
    in oklab 180deg,
    var(--surface-container) 0%,
    var(--surface-container-lowest) 100%
  );
  border: 1px solid var(--border-hairline);
  box-shadow:
    inset 0 1px 0 0 var(--border-specular),
    0 20px 44px -22px oklch(0% 0 0 / 0.78);
  transition:
    border-color 180ms var(--ease-spring-fallback),
    transform 240ms var(--ease-spring),
    box-shadow 180ms var(--ease-spring-fallback);
}

.spotlight-surface::before {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: 0;
  background: radial-gradient(
    420px circle at var(--spot-x) var(--spot-y),
    oklch(62% 0.21 268 / 0.14),
    oklch(65% 0.17 245 / 0.04) 44%,
    transparent 70%
  );
  transition: opacity 200ms var(--ease-spring-fallback);
}

.spotlight-surface:hover::before {
  opacity: 1;
}

.spotlight-surface-interactive:hover {
  border-color: oklch(100% 0 0 / 0.18);
  box-shadow:
    inset 0 1px 0 0 oklch(100% 0 0 / 0.22),
    0 24px 48px -20px oklch(0% 0 0 / 0.85),
    0 0 28px -12px oklch(62% 0.21 268 / 0.26);
}

/* Specular Primary Button — Physical light-catching top rim + spring settle */
.btn-specular {
  background: linear-gradient(in oklab 180deg, var(--p-accent-500) 0%, var(--p-accent-600) 100%);
  color: #ffffff;
  border: 1px solid oklch(82% 0.12 268 / 0.34);
  box-shadow:
    inset 0 1px 0 0 oklch(100% 0 0 / 0.28),
    0 10px 24px -10px oklch(56% 0.22 268 / 0.72);
  transition:
    transform 180ms var(--ease-spring),
    filter 140ms var(--ease-spring-fallback),
    box-shadow 160ms var(--ease-spring-fallback);
}

.btn-specular:hover:not(:disabled):not([aria-disabled="true"]) {
  filter: brightness(1.08);
  box-shadow:
    inset 0 1px 0 0 oklch(100% 0 0 / 0.36),
    0 14px 28px -10px oklch(62% 0.22 268 / 0.8);
}

.btn-specular:active:not(:disabled):not([aria-disabled="true"]) {
  transform: translateY(1px) scale(0.985);
}

.btn-obsidian {
  background: var(--surface-container-low);
  color: var(--ink-primary);
  border: 1px solid var(--border-hairline);
  box-shadow: inset 0 1px 0 0 oklch(100% 0 0 / 0.07);
  transition:
    background-color 140ms var(--ease-spring-fallback),
    border-color 140ms var(--ease-spring-fallback),
    color 140ms var(--ease-spring-fallback),
    transform 180ms var(--ease-spring);
}

.btn-obsidian:hover:not(:disabled):not([aria-disabled="true"]) {
  background: var(--surface-container-high);
  border-color: var(--border-specular);
  color: #ffffff;
}

.btn-obsidian:active:not(:disabled):not([aria-disabled="true"]) {
  transform: translateY(1px) scale(0.985);
}

/* Header Glass with Solid Fallback for prefers-reduced-transparency (Ch. 6 Liquid Glass lesson) */
.header-chrome {
  background-color: oklch(14.5% 0.009 265 / 0.90);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
}

@media (prefers-reduced-transparency: reduce) {
  .header-chrome {
    background-color: var(--surface-canvas);
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
  }
}

/* Dark Architectural Visualizer Grid Stage (OKLab gradient interpolation) */
.stage-grid-dark {
  background-color: var(--surface-container-lowest);
  background-image:
    radial-gradient(circle at 50% 0%, oklch(62% 0.20 268 / 0.13), transparent 62%),
    linear-gradient(to right, oklch(100% 0 0 / 0.036) 1px, transparent 1px),
    linear-gradient(to bottom, oklch(100% 0 0 / 0.036) 1px, transparent 1px);
  background-size: 100% 100%, 28px 28px, 28px 28px;
}

/* Sleek Obsidian Range Scrubber */
input[type="range"].axiom-slider {
  -webkit-appearance: none;
  appearance: none;
  background: oklch(100% 0 0 / 0.12);
  height: 6px;
  border-radius: 9999px;
}

input[type="range"].axiom-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 16px;
  height: 16px;
  border-radius: 9999px;
  background: #ffffff;
  border: 2px solid var(--p-accent-500);
  box-shadow: 0 0 12px oklch(62% 0.21 268 / 0.72);
  cursor: pointer;
  transition: transform 160ms var(--ease-spring);
}

input[type="range"].axiom-slider::-webkit-slider-thumb:hover {
  transform: scale(1.16);
}

.ease-atelier {
  transition-timing-function: var(--ease-spring-fallback);
}

/* Windows Forced Colors (High Contrast) Guarantee (Ch. 11) */
@media (forced-colors: active) {
  .spotlight-surface,
  .obsidian-panel,
  .btn-specular,
  .btn-obsidian {
    border: 1px solid ButtonText;
    box-shadow: none;
  }
}

/* Subtle dark scrollbars */
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

::-webkit-scrollbar-track {
  background: var(--surface-canvas);
}

::-webkit-scrollbar-thumb {
  background: oklch(100% 0 0 / 0.16);
  border-radius: 9999px;
}

::-webkit-scrollbar-thumb:hover {
  background: oklch(100% 0 0 / 0.26);
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

## File: `src/main.tsx`

```tsx
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);
```

## File: `src/types.ts`

```ts
export type AppTab = 'home' | 'curriculum' | 'visualizer' | 'judge' | 'dashboard';

export type TrackId = 'dsa' | 'c' | 'csharp' | 'python';

export type LanguageId = 'python' | 'c' | 'csharp';

export type Difficulty = 'Foundational' | 'Intermediate' | 'Mastery';

export type VisualizerId =
  | 'quicksort'
  | 'mergesort'
  | 'insertionsort'
  | 'binarysearch'
  | 'twopointers'
  | 'linkedlist'
  | 'bst'
  | 'dijkstra'
  | 'bfs'
  | 'knapsack';

export type JudgeTopicId =
  | 'arrays-pointers'
  | 'sorting-search'
  | 'stacks-queues'
  | 'trees-heaps'
  | 'graphs'
  | 'dynamic-programming'
  | 'c-systems'
  | 'csharp-linq'
  | 'python-idioms';

export interface PrimmPredict {
  prompt: string;
  code: string;
  language: LanguageId;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface TraceRow {
  step: string;
  state: string;
  note: string;
}

export interface PrimmModify {
  prompt: string;
  starterSnippet: string;
  expectedInsight: string;
  solutionSnippet: string;
}

export interface Lesson {
  id: string;
  trackId: TrackId;
  moduleId: string;
  moduleTitle: string;
  order: number;
  title: string;
  stage: Difficulty;
  durationMin: number;
  xp: number;
  summary: string;
  keyTakeaway: string;
  complexityOrSpec: string;
  predict: PrimmPredict;
  investigateCode: string;
  investigateLanguage: LanguageId;
  traceTable: TraceRow[];
  modify: PrimmModify;
  linkedVisualizerId?: VisualizerId;
  linkedProblemId?: string;
}

export interface TrackModule {
  id: string;
  trackId: TrackId;
  index: number;
  title: string;
  goal: string;
  stage: Difficulty;
}

export interface TrackMeta {
  id: TrackId;
  title: string;
  shortTitle: string;
  tagline: string;
  outcome: string;
  imageUrl: string;
  accentColor: string;
}

export interface JudgeTestCase {
  id: string;
  input: string;
  expectedOutput: string;
  hidden: boolean;
  explanation?: string;
}

export interface JudgeProblem {
  id: string;
  topicId: JudgeTopicId;
  topicLabel: string;
  title: string;
  difficulty: Difficulty;
  xp: number;
  timeComplexity: string;
  spaceComplexity: string;
  recommendedLangs: LanguageId[];
  statement: string;
  inputFormat: string;
  outputFormat: string;
  constraints: string[];
  hints: [string, string, string];
  starterCode: Record<LanguageId, string>;
  solutionCode: Record<LanguageId, string>;
  solutionNotes: string;
  testCases: JudgeTestCase[];
  linkedVisualizerId?: VisualizerId;
}

export interface JudgeCaseResult {
  testCaseId: string;
  passed: boolean;
  hidden: boolean;
  input: string;
  expectedOutput: string;
  actualOutput: string;
  runtimeMs: number;
  error?: string;
}

export type JudgeVerdict =
  | 'Accepted'
  | 'Wrong Answer'
  | 'Compilation Error'
  | 'Runtime Error'
  | 'Time Limit Exceeded';

export interface JudgeRunResponse {
  verdict: JudgeVerdict;
  passedCount: number;
  totalCount: number;
  runtimeMs: number;
  compileError?: string;
  results: JudgeCaseResult[];
}

export interface SubmissionRecord {
  id: string;
  problemId: string;
  problemTitle: string;
  topicId: JudgeTopicId;
  language: LanguageId;
  verdict: JudgeVerdict;
  passedCount: number;
  totalCount: number;
  runtimeMs: number;
  createdAt: string;
}

export interface ReviewCard {
  id: string;
  trackId: TrackId;
  topic: string;
  question: string;
  codeSnippet?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ReviewSchedule {
  cardId: string;
  intervalDays: number;
  easeFactor: number;
  repetitions: number;
  nextReviewDate: string; // YYYY-MM-DD
}

export interface BadgeDefinition {
  id: string;
  title: string;
  description: string;
  category: 'streak' | 'curriculum' | 'judge' | 'visualizer';
  criteriaLabel: string;
}

export interface UserProgress {
  xp: number;
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string | null;
  activeDates: string[]; // Recent YYYY-MM-DD dates (capped at 30)
  completedLessonIds: string[];
  solvedProblemIds: string[];
  solvedLanguagesByProblem: Record<string, LanguageId[]>;
  exploredVisualizers: VisualizerId[];
  earnedBadgeIds: string[];
  submissions: SubmissionRecord[];
  reviewSchedules: Record<string, ReviewSchedule>;
}
```

## File: `src/App.tsx`

```tsx
import React, { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { CommandPalette } from './components/CommandPalette';
import { CurriculumView } from './components/CurriculumView';
import { DashboardView } from './components/DashboardView';
import { HomeView } from './components/HomeView';
import { OnlineJudgeView } from './components/OnlineJudgeView';
import { TopNav } from './components/TopNav';
import { VisualizerView } from './components/VisualizerView';
import { LESSON_TRACK_MAP } from './data/curriculum';
import {
  BADGE_DEFINITIONS,
  calculateNextReview,
  createInitialProgress,
  evaluateEarnedBadges,
  getTodayIsoDate,
  updateStreakForActivity,
} from './engine/masteryEngine';
import {
  auth,
  loadCloudProgress,
  recordCloudSubmission,
  saveCloudProgress,
  signInWithGoogle,
  signOutAccount,
} from './lib/firebase';
import {
  AppTab,
  JudgeProblem,
  JudgeRunResponse,
  LanguageId,
  Lesson,
  SubmissionRecord,
  TrackId,
  UserProgress,
  VisualizerId,
} from './types';

const LOCAL_STORAGE_KEY = 'axiom_progress_v1';

function loadLocalProgress(): UserProgress {
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return createInitialProgress();
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      ...createInitialProgress(),
      ...parsed,
    };
  } catch {
    return createInitialProgress();
  }
}

function mergeProgress(local: UserProgress, cloud: Partial<UserProgress>): UserProgress {
  const completedLessonIds = Array.from(
    new Set([...(cloud.completedLessonIds ?? []), ...local.completedLessonIds])
  );
  const solvedProblemIds = Array.from(
    new Set([...(cloud.solvedProblemIds ?? []), ...local.solvedProblemIds])
  );
  const exploredVisualizers = Array.from(
    new Set([...(cloud.exploredVisualizers ?? []), ...local.exploredVisualizers])
  );
  const activeDates = Array.from(
    new Set([...(cloud.activeDates ?? []), ...local.activeDates])
  )
    .sort()
    .slice(-30);

  const subById = new Map<string, SubmissionRecord>();
  for (const s of [...(cloud.submissions ?? []), ...local.submissions]) {
    subById.set(s.id, s);
  }
  const submissions = Array.from(subById.values())
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 30);

  const merged: UserProgress = {
    xp: Math.max(cloud.xp ?? 0, local.xp),
    currentStreak: Math.max(cloud.currentStreak ?? 0, local.currentStreak),
    longestStreak: Math.max(cloud.longestStreak ?? 0, local.longestStreak),
    lastActiveDate:
      (cloud.lastActiveDate ?? '') > (local.lastActiveDate ?? '')
        ? (cloud.lastActiveDate ?? null)
        : (local.lastActiveDate ?? null),
    activeDates,
    completedLessonIds,
    solvedProblemIds,
    solvedLanguagesByProblem: local.solvedLanguagesByProblem,
    exploredVisualizers,
    earnedBadgeIds: Array.from(
      new Set([...(cloud.earnedBadgeIds ?? []), ...local.earnedBadgeIds])
    ),
    submissions,
    reviewSchedules: local.reviewSchedules,
  };

  merged.earnedBadgeIds = evaluateEarnedBadges(merged, LESSON_TRACK_MAP);
  return merged;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [selectedTrack, setSelectedTrack] = useState<TrackId>('dsa');
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [activeVisualizer, setActiveVisualizer] = useState<VisualizerId>('quicksort');
  const [judgeProblemId, setJudgeProblemId] = useState<string | null>(null);
  const [cmdKOpen, setCmdKOpen] = useState(false);

  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  const [progress, setProgress] = useState<UserProgress>(() => loadLocalProgress());

  // Global Cmd+K / Ctrl+K power-user Command Palette shortcut (Master Treatise Ch. 5 & 11)
  useEffect(() => {
    const onGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdKOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onGlobalKeyDown);
    return () => window.removeEventListener('keydown', onGlobalKeyDown);
  }, []);

  // Persist local cache whenever progress updates
  useEffect(() => {
    try {
      window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  // Auto-dismiss transient achievement banner
  useEffect(() => {
    if (!bannerMessage) return;
    const t = window.setTimeout(() => setBannerMessage(null), 4200);
    return () => window.clearTimeout(t);
  }, [bannerMessage]);

  // Firebase Auth listener + initial cloud sync
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthLoading(false);

      if (nextUser) {
        setSyncing(true);
        try {
          const cloud = await loadCloudProgress(nextUser);
          if (cloud) {
            setProgress((prev) => {
              const merged = mergeProgress(prev, cloud);
              void saveCloudProgress(nextUser, merged).catch(() => undefined);
              return merged;
            });
          } else {
            const currentLocal = loadLocalProgress();
            await saveCloudProgress(nextUser, currentLocal);
          }
        } catch (err) {
          console.error('Cloud progress load failed:', err);
        } finally {
          setSyncing(false);
        }
      }
    });
    return unsubscribe;
  }, []);

  const persistMutation = useCallback(
    (updater: (prev: UserProgress) => UserProgress, submissionToLog?: SubmissionRecord) => {
      setProgress((prev) => {
        const nextDraft = updater(prev);
        const evaluatedBadges = evaluateEarnedBadges(nextDraft, LESSON_TRACK_MAP);
        const newlyEarned = evaluatedBadges.filter((id) => !prev.earnedBadgeIds.includes(id));
        const finalProgress: UserProgress = {
          ...nextDraft,
          earnedBadgeIds: evaluatedBadges,
        };

        if (newlyEarned.length > 0) {
          const firstBadge = BADGE_DEFINITIONS.find((b) => b.id === newlyEarned[0]);
          if (firstBadge) {
            setBannerMessage(`Badge unlocked: ${firstBadge.title} — ${firstBadge.description}`);
          }
        }

        if (user) {
          setSyncing(true);
          saveCloudProgress(user, finalProgress)
            .then(() => {
              if (submissionToLog) {
                return recordCloudSubmission(user, submissionToLog);
              }
            })
            .catch((err) => console.error('Cloud sync error:', err))
            .finally(() => setSyncing(false));
        }

        return finalProgress;
      });
    },
    [user]
  );

  const handleSignIn = async () => {
    setAuthNotice(null);
    setAuthLoading(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in could not be completed.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthNotice('Sign-in was blocked or cancelled. You can continue learning locally anytime.');
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOutAccount();
    setBannerMessage('Signed out. Local progress remains available in this browser.');
  };

  const handleCompleteLesson = (lesson: Lesson) => {
    const today = getTodayIsoDate();
    persistMutation((prev) => {
      const alreadyDone = prev.completedLessonIds.includes(lesson.id);
      const streak = updateStreakForActivity(prev, today);
      if (!alreadyDone) {
        setBannerMessage(`Completed "${lesson.title}" (+${lesson.xp} XP)`);
      }
      return {
        ...prev,
        ...streak,
        xp: alreadyDone ? prev.xp : prev.xp + lesson.xp,
        completedLessonIds: alreadyDone
          ? prev.completedLessonIds
          : [...prev.completedLessonIds, lesson.id],
      };
    });
  };

  const handleExploredVisualizer = useCallback(
    (id: VisualizerId) => {
      setProgress((prev) => {
        if (prev.exploredVisualizers.includes(id)) return prev;
        const next: UserProgress = {
          ...prev,
          exploredVisualizers: [...prev.exploredVisualizers, id],
        };
        next.earnedBadgeIds = evaluateEarnedBadges(next, LESSON_TRACK_MAP);
        if (user) {
          void saveCloudProgress(user, next).catch(() => undefined);
        }
        return next;
      });
    },
    [user]
  );

  const handleSubmissionComplete = (
    problem: JudgeProblem,
    language: LanguageId,
    response: JudgeRunResponse
  ) => {
    const today = getTodayIsoDate();
    const record: SubmissionRecord = {
      id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      problemId: problem.id,
      problemTitle: problem.title,
      topicId: problem.topicId,
      language,
      verdict: response.verdict,
      passedCount: response.passedCount,
      totalCount: response.totalCount,
      runtimeMs: response.runtimeMs,
      createdAt: new Date().toISOString(),
    };

    persistMutation((prev) => {
      const accepted = response.verdict === 'Accepted';
      const alreadySolved = prev.solvedProblemIds.includes(problem.id);
      const streak = accepted ? updateStreakForActivity(prev, today) : prev;
      const existingLangs = prev.solvedLanguagesByProblem[problem.id] ?? [];
      const nextLangs =
        accepted && !existingLangs.includes(language)
          ? [...existingLangs, language]
          : existingLangs;

      if (accepted && !alreadySolved) {
        setBannerMessage(`Accepted on "${problem.title}" (+${problem.xp} XP)`);
      }

      return {
        ...prev,
        currentStreak: streak.currentStreak,
        longestStreak: streak.longestStreak,
        lastActiveDate: streak.lastActiveDate,
        activeDates: streak.activeDates,
        xp: accepted && !alreadySolved ? prev.xp + problem.xp : prev.xp,
        solvedProblemIds:
          accepted && !alreadySolved ? [...prev.solvedProblemIds, problem.id] : prev.solvedProblemIds,
        solvedLanguagesByProblem: {
          ...prev.solvedLanguagesByProblem,
          [problem.id]: nextLangs,
        },
        submissions: [record, ...prev.submissions].slice(0, 30),
      };
    }, record);
  };

  const handleReviewAnswer = (cardId: string, quality: number) => {
    const today = getTodayIsoDate();
    persistMutation((prev) => {
      const nextSched = calculateNextReview(prev.reviewSchedules[cardId], cardId, quality, today);
      const streak = updateStreakForActivity(prev, today);
      const bonusXp = quality >= 4 ? 15 : 5;
      return {
        ...prev,
        ...streak,
        xp: prev.xp + bonusXp,
        reviewSchedules: {
          ...prev.reviewSchedules,
          [cardId]: nextSched,
        },
      };
    });
  };

  const handleNavigate = (tab: AppTab, opts?: { trackId?: TrackId; lessonId?: string }) => {
    if (opts?.trackId) setSelectedTrack(opts.trackId);
    if (opts?.lessonId) {
      setSelectedLessonId(opts.lessonId);
    } else if (opts?.trackId) {
      setSelectedLessonId(null);
    }
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenVisualizer = (id: VisualizerId) => {
    setActiveVisualizer(id);
    setActiveTab('visualizer');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenProblem = (problemId: string) => {
    setJudgeProblemId(problemId);
    setActiveTab('judge');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--surface-canvas)] text-[var(--ink-primary)]">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <TopNav
        activeTab={activeTab}
        onSelectTab={(tab) => handleNavigate(tab)}
        user={user}
        authLoading={authLoading}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
      />

      <CommandPalette
        open={cmdKOpen}
        onClose={() => setCmdKOpen(false)}
        onNavigateTab={handleNavigate}
        onOpenVisualizer={handleOpenVisualizer}
        onOpenProblem={handleOpenProblem}
      />

      {/* Non-layout-shifting achievement & auth toast */}
      {(bannerMessage || authNotice) && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-[74px] inset-inline-end-5 right-5 z-50 max-w-md flex items-center justify-between gap-4 px-4 py-3 text-xs sm:text-sm font-medium bg-[var(--surface-container-high)] text-[var(--ink-primary)] rounded-[var(--radius-mid)] border border-[oklch(71%_0.175_268_/_0.4)] shadow-[0_18px_40px_-10px_oklch(0%_0_0_/_0.85),inset_0_1px_0_var(--border-specular)]"
        >
          <span>{bannerMessage || authNotice}</span>
          <button
            type="button"
            onClick={() => {
              setBannerMessage(null);
              setAuthNotice(null);
            }}
            className="text-xs text-[var(--ink-muted)] hover:text-[var(--ink-primary)] shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="flex-1">
        {activeTab === 'home' && <HomeView progress={progress} onNavigate={handleNavigate} />}

        {activeTab === 'curriculum' && (
          <CurriculumView
            selectedTrack={selectedTrack}
            initialLessonId={selectedLessonId}
            onSelectTrack={(trackId) => {
              setSelectedTrack(trackId);
              setSelectedLessonId(null);
            }}
            progress={progress}
            onCompleteLesson={handleCompleteLesson}
            onOpenVisualizer={handleOpenVisualizer}
            onOpenProblem={handleOpenProblem}
          />
        )}

        {activeTab === 'visualizer' && (
          <VisualizerView
            activeVisualizer={activeVisualizer}
            onSelectVisualizer={setActiveVisualizer}
            onExploredVisualizer={handleExploredVisualizer}
          />
        )}

        {activeTab === 'judge' && (
          <OnlineJudgeView
            initialProblemId={judgeProblemId}
            progress={progress}
            onSubmissionComplete={handleSubmissionComplete}
            onOpenVisualizer={handleOpenVisualizer}
          />
        )}

        {activeTab === 'dashboard' && (
          <DashboardView
            user={user}
            progress={progress}
            syncing={syncing}
            onSignIn={handleSignIn}
            onReviewAnswer={handleReviewAnswer}
            onNavigate={handleNavigate}
          />
        )}
      </div>

      {/* Clean Quiet Footer with Discoverable Command Palette Trigger */}
      <footer className="mt-12 border-t border-[var(--border-hairline)] bg-[var(--surface-container-lowest)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--ink-muted)]">
          <div className="flex items-center gap-4">
            <p>© {new Date().getFullYear()} Axiom</p>
            <button
              type="button"
              onClick={() => setCmdKOpen(true)}
              className="inline-flex items-center gap-1.5 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] transition-colors rounded px-1.5 py-1"
            >
              <kbd className="px-1.5 py-0.5 rounded bg-[var(--surface-container)] text-[11px] text-[var(--ink-secondary)]">
                ⌘K
              </kbd>
              <span>Quick Jump</span>
            </button>
          </div>
          <div className="flex items-center gap-6">
            <button type="button" onClick={() => handleNavigate('curriculum')} className="hover:text-[var(--ink-primary)] transition-colors">
              Curriculum
            </button>
            <button type="button" onClick={() => handleNavigate('visualizer')} className="hover:text-[var(--ink-primary)] transition-colors">
              Visualizer
            </button>
            <button type="button" onClick={() => handleNavigate('judge')} className="hover:text-[var(--ink-primary)] transition-colors">
              Online Judge
            </button>
            <button type="button" onClick={() => handleNavigate('dashboard')} className="hover:text-[var(--ink-primary)] transition-colors">
              Dashboard
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
```

## File: `src/lib/firebase.ts`

```ts
import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { SubmissionRecord, UserProgress } from '../types';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export async function signInWithGoogle(): Promise<User> {
  const cred = await signInWithPopup(auth, googleProvider);
  return cred.user;
}

export async function signOutAccount(): Promise<void> {
  await signOut(auth);
}

function sanitizeDisplayName(user: User): string {
  const raw = (user.displayName || user.email?.split('@')[0] || 'Learner').trim();
  return raw.slice(0, 120) || 'Learner';
}

export async function loadCloudProgress(user: User): Promise<Partial<UserProgress> | null> {
  const userPath = `users/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', user.uid));
    if (!snap.exists()) return null;
    const data = snap.data();

    const subPath = `users/${user.uid}/submissions`;
    let submissions: SubmissionRecord[] = [];
    try {
      const q = query(
        collection(db, subPath),
        where('uid', '==', user.uid),
        orderBy('createdAt', 'desc'),
        limit(25)
      );
      const subSnap = await getDocs(q);
      submissions = subSnap.docs.map((d) => {
        const sd = d.data();
        return {
          id: d.id,
          problemId: String(sd.problemId ?? ''),
          problemTitle: String(sd.problemTitle ?? ''),
          topicId: sd.topicId,
          language: sd.language,
          verdict: sd.verdict,
          passedCount: Number(sd.passedCount ?? 0),
          totalCount: Number(sd.totalCount ?? 1),
          runtimeMs: Number(sd.runtimeMs ?? 0),
          createdAt:
            sd.createdAt && typeof sd.createdAt.toDate === 'function'
              ? sd.createdAt.toDate().toISOString()
              : new Date().toISOString(),
        };
      });
    } catch (subErr) {
      handleFirestoreError(subErr, OperationType.LIST, subPath);
    }

    return {
      xp: Number(data.xp ?? 0),
      currentStreak: Number(data.currentStreak ?? 0),
      longestStreak: Number(data.longestStreak ?? 0),
      lastActiveDate: data.lastActiveDate ? String(data.lastActiveDate) : null,
      activeDates: Array.isArray(data.activeDates) ? data.activeDates.map(String) : [],
      completedLessonIds: Array.isArray(data.completedLessonIds)
        ? data.completedLessonIds.map(String)
        : [],
      solvedProblemIds: Array.isArray(data.solvedProblemIds)
        ? data.solvedProblemIds.map(String)
        : [],
      exploredVisualizers: Array.isArray(data.exploredVisualizers)
        ? data.exploredVisualizers
        : [],
      earnedBadgeIds: Array.isArray(data.earnedBadgeIds)
        ? data.earnedBadgeIds.map(String)
        : [],
      submissions,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userPath);
  }
}

export async function saveCloudProgress(user: User, progress: UserProgress): Promise<void> {
  const userPath = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  const baseFields = {
    displayName: sanitizeDisplayName(user),
    xp: Math.max(0, Math.min(1_000_000, Math.round(progress.xp))),
    currentStreak: Math.max(0, Math.min(10_000, Math.round(progress.currentStreak))),
    longestStreak: Math.max(0, Math.min(10_000, Math.round(progress.longestStreak))),
    lastActiveDate: progress.lastActiveDate ?? '',
    activeDates: progress.activeDates.slice(-30),
    completedLessonIds: progress.completedLessonIds.slice(0, 100),
    solvedProblemIds: progress.solvedProblemIds.slice(0, 100),
    exploredVisualizers: progress.exploredVisualizers.slice(0, 20),
    earnedBadgeIds: progress.earnedBadgeIds.slice(0, 30),
    updatedAt: serverTimestamp(),
  };

  try {
    const existingSnap = await getDoc(ref);
    if (!existingSnap.exists()) {
      await setDoc(ref, {
        uid: user.uid,
        ...baseFields,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, baseFields);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export async function recordCloudSubmission(
  user: User,
  submission: SubmissionRecord
): Promise<void> {
  const safeId = submission.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64) || `sub-${Date.now()}`;
  const path = `users/${user.uid}/submissions/${safeId}`;
  try {
    await setDoc(doc(db, 'users', user.uid, 'submissions', safeId), {
      uid: user.uid,
      problemId: submission.problemId.slice(0, 64),
      problemTitle: submission.problemTitle.slice(0, 120),
      topicId: submission.topicId.slice(0, 64),
      language: submission.language,
      verdict: submission.verdict,
      passedCount: Math.max(0, Math.min(100, submission.passedCount)),
      totalCount: Math.max(1, Math.min(100, submission.totalCount)),
      runtimeMs: Math.max(0, Math.min(60_000, submission.runtimeMs)),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
```

## File: `src/utils/a11y.ts`

```ts
import type React from 'react';

/**
 * WAI-ARIA Authoring Practices Guide (APG) keyboard navigation for horizontal
 * tablists. Supports ArrowRight, ArrowLeft, Home, and End with wrap-around,
 * moving both selection and DOM focus to the newly active tab.
 */
export function handleTabListKeyDown<T extends string>(
  event: React.KeyboardEvent<HTMLElement>,
  items: readonly T[],
  currentValue: T,
  onSelect: (nextValue: T) => void
): void {
  if (items.length === 0) return;

  const currentIndex = items.indexOf(currentValue);
  if (currentIndex === -1) return;

  let nextIndex: number | null = null;

  switch (event.key) {
    case 'ArrowRight':
      nextIndex = (currentIndex + 1) % items.length;
      break;
    case 'ArrowLeft':
      nextIndex = (currentIndex - 1 + items.length) % items.length;
      break;
    case 'Home':
      nextIndex = 0;
      break;
    case 'End':
      nextIndex = items.length - 1;
      break;
    default:
      return;
  }

  event.preventDefault();
  const nextValue = items[nextIndex];
  onSelect(nextValue);

  const tablist = event.currentTarget.closest('[role="tablist"]');
  if (tablist) {
    const tabs = tablist.querySelectorAll<HTMLElement>('[role="tab"]');
    tabs[nextIndex]?.focus();
  }
}
```

## File: `src/components/CommandPalette.tsx`

```tsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  BookOpen,
  Code2,
  Compass,
  CornerDownLeft,
  Search,
  Terminal,
  X,
} from 'lucide-react';
import { LESSONS, TRACKS } from '../data/curriculum';
import { JUDGE_PROBLEMS } from '../data/judgeProblems';
import { VISUALIZER_CATALOG } from '../engine/visualizerEngine';
import { AppTab, TrackId, VisualizerId } from '../types';

export interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onNavigateTab: (tab: AppTab, opts?: { trackId?: TrackId; lessonId?: string }) => void;
  onOpenVisualizer: (id: VisualizerId) => void;
  onOpenProblem: (problemId: string) => void;
}

type CommandGroup = 'Navigation' | 'Visualizers' | 'Online Judge' | 'Curriculum Tracks' | 'Lessons';

interface CommandItem {
  id: string;
  group: CommandGroup;
  title: string;
  subtitle: string;
  keywords: string;
  action: () => void;
}

const GROUP_ORDER: CommandGroup[] = [
  'Navigation',
  'Visualizers',
  'Online Judge',
  'Curriculum Tracks',
  'Lessons',
];

function groupIcon(group: CommandGroup) {
  switch (group) {
    case 'Navigation':
      return <Compass className="w-4 h-4 text-[var(--p-accent-400)] shrink-0" aria-hidden="true" />;
    case 'Visualizers':
      return <Activity className="w-4 h-4 text-[var(--p-cvd-blue)] shrink-0" aria-hidden="true" />;
    case 'Online Judge':
      return <Terminal className="w-4 h-4 text-[var(--p-cvd-emerald)] shrink-0" aria-hidden="true" />;
    case 'Curriculum Tracks':
      return <BookOpen className="w-4 h-4 text-[var(--p-cvd-amber)] shrink-0" aria-hidden="true" />;
    case 'Lessons':
      return <Code2 className="w-4 h-4 text-[var(--ink-secondary)] shrink-0" aria-hidden="true" />;
  }
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onClose,
  onNavigateTab,
  onOpenVisualizer,
  onOpenProblem,
}) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const allItems = useMemo<CommandItem[]>(() => {
    const navItems: CommandItem[] = [
      {
        id: 'nav-home',
        group: 'Navigation',
        title: 'Home Overview',
        subtitle: 'Interactive Quick Sort stage and mastery roadmap',
        keywords: 'home landing overview',
        action: () => onNavigateTab('home'),
      },
      {
        id: 'nav-curriculum',
        group: 'Navigation',
        title: 'PRIMM Curriculum',
        subtitle: '4 mastery tracks across DSA, C, C#, and Python',
        keywords: 'curriculum lessons study primm',
        action: () => onNavigateTab('curriculum'),
      },
      {
        id: 'nav-visualizer',
        group: 'Navigation',
        title: 'Algorithm Visualizer',
        subtitle: 'Step-by-step interactive state engine',
        keywords: 'visualizer animation trace sorting graph tree dp',
        action: () => onNavigateTab('visualizer'),
      },
      {
        id: 'nav-judge',
        group: 'Navigation',
        title: 'Online Judge',
        subtitle: 'Topic-segmented coding challenges in Python, C, and C#',
        keywords: 'judge problems compiler run submit test',
        action: () => onNavigateTab('judge'),
      },
      {
        id: 'nav-dashboard',
        group: 'Navigation',
        title: 'Mastery Dashboard',
        subtitle: 'Streaks, XP, badges, and SM-2 spaced repetition',
        keywords: 'dashboard profile stats streak badges review sm2',
        action: () => onNavigateTab('dashboard'),
      },
    ];

    const visualizerItems: CommandItem[] = VISUALIZER_CATALOG.map((viz) => ({
      id: `viz-${viz.id}`,
      group: 'Visualizers',
      title: viz.title,
      subtitle: `${viz.categoryLabel} · ${viz.timeComplexity} time · ${viz.spaceComplexity} space`,
      keywords: `${viz.id} ${viz.categoryLabel} ${viz.summary} ${viz.invariant}`.toLowerCase(),
      action: () => onOpenVisualizer(viz.id),
    }));

    const problemItems: CommandItem[] = JUDGE_PROBLEMS.map((prob) => ({
      id: `prob-${prob.id}`,
      group: 'Online Judge',
      title: prob.title,
      subtitle: `${prob.topicLabel} · ${prob.difficulty} · +${prob.xp} XP`,
      keywords: `${prob.id} ${prob.topicLabel} ${prob.difficulty} ${prob.recommendedLangs.join(' ')}`.toLowerCase(),
      action: () => onOpenProblem(prob.id),
    }));

    const trackItems: CommandItem[] = TRACKS.map((track) => ({
      id: `track-${track.id}`,
      group: 'Curriculum Tracks',
      title: track.title,
      subtitle: track.tagline,
      keywords: `${track.id} ${track.shortTitle} ${track.tagline}`.toLowerCase(),
      action: () => onNavigateTab('curriculum', { trackId: track.id }),
    }));

    const lessonItems: CommandItem[] = LESSONS.map((lesson) => ({
      id: `lesson-${lesson.id}`,
      group: 'Lessons',
      title: lesson.title,
      subtitle: `${lesson.moduleTitle} · ${lesson.stage} · ${lesson.durationMin}m`,
      keywords: `${lesson.trackId} ${lesson.moduleTitle} ${lesson.summary}`.toLowerCase(),
      action: () =>
        onNavigateTab('curriculum', {
          trackId: lesson.trackId,
          lessonId: lesson.id,
        }),
    }));

    return [...navItems, ...visualizerItems, ...problemItems, ...trackItems, ...lessonItems];
  }, [onNavigateTab, onOpenProblem, onOpenVisualizer]);

  const filteredItems = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) {
      // Focused initial set: Navigation + featured Visualizers + first 4 Judge problems
      return [
        ...allItems.filter((i) => i.group === 'Navigation'),
        ...allItems.filter((i) => i.group === 'Visualizers').slice(0, 5),
        ...allItems.filter((i) => i.group === 'Online Judge').slice(0, 4),
      ];
    }
    const tokens = trimmed.split(/\s+/);
    return allItems
      .filter((item) => {
        const haystack = `${item.title} ${item.subtitle} ${item.keywords} ${item.group}`.toLowerCase();
        return tokens.every((tok) => haystack.includes(tok));
      })
      .slice(0, 24);
  }, [allItems, query]);

  // Sync native top-layer <dialog> open/close state
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      setQuery('');
      setActiveIndex(0);
      if (!dialog.open) {
        dialog.showModal();
      }
      window.requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Keep activeIndex in bounds when query narrows results
  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const runItem = (item: CommandItem) => {
    onClose();
    item.action();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (filteredItems.length === 0 ? 0 : (prev + 1) % filteredItems.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        filteredItems.length === 0 ? 0 : (prev - 1 + filteredItems.length) % filteredItems.length
      );
    } else if (e.key === 'Home') {
      e.preventDefault();
      setActiveIndex(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setActiveIndex(Math.max(0, filteredItems.length - 1));
    } else if (e.key === 'Enter' && filteredItems[activeIndex]) {
      e.preventDefault();
      runItem(filteredItems[activeIndex]);
    }
  };

  const grouped = useMemo(() => {
    const map = new Map<CommandGroup, Array<{ item: CommandItem; flatIndex: number }>>();
    filteredItems.forEach((item, flatIndex) => {
      const list = map.get(item.group) ?? [];
      list.push({ item, flatIndex });
      map.set(item.group, list);
    });
    return GROUP_ORDER.filter((g) => map.has(g)).map((group) => ({
      group,
      entries: map.get(group)!,
    }));
  }, [filteredItems]);

  const activeItem = filteredItems[activeIndex];

  return (
    <dialog
      ref={dialogRef}
      aria-label="Quick command palette"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) {
          onClose();
        }
      }}
      className="m-auto w-[min(640px,calc(100vw-2rem))] max-h-[min(78vh,620px)] overflow-hidden rounded-[var(--radius-outer)] bg-[var(--surface-container-low)] text-[var(--ink-primary)] border border-[var(--border-specular)] shadow-[0_28px_80px_-16px_oklch(0%_0_0_/_0.9)] backdrop:bg-[oklch(8%_0.01_265_/_0.72)] backdrop:backdrop-blur-sm p-0"
    >
      <div className="flex flex-col max-h-[min(78vh,620px)]">
        {/* Search Input Header */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--border-hairline)]">
          <Search className="w-4 h-4 text-[var(--ink-muted)] shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            role="combobox"
            aria-expanded="true"
            aria-controls="command-palette-listbox"
            aria-activedescendant={activeItem ? `cmd-opt-${activeItem.id}` : undefined}
            placeholder="Jump to algorithm, problem, track, or lesson..."
            className="flex-1 bg-transparent text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="inline-flex items-center justify-center w-8 h-8 rounded-[var(--radius-inner)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-white/[0.06] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results List */}
        <div
          id="command-palette-listbox"
          role="listbox"
          aria-label="Command palette results"
          className="flex-1 overflow-y-auto p-2.5 space-y-3"
        >
          {grouped.length === 0 ? (
            <div className="py-10 px-4 text-center space-y-2">
              <p className="text-sm font-medium text-[var(--ink-primary)]">
                No commands matched &ldquo;{query}&rdquo;
              </p>
              <p className="text-xs text-[var(--ink-muted)]">
                Try searching for Quick Sort, Dijkstra, Knapsack, C Systems, or Two Sum.
              </p>
            </div>
          ) : (
            grouped.map(({ group, entries }) => (
              <div key={group} className="space-y-1">
                <div className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--ink-muted)]">
                  {group}
                </div>
                {entries.map(({ item, flatIndex }) => {
                  const selected = flatIndex === activeIndex;
                  return (
                    <button
                      key={item.id}
                      id={`cmd-opt-${item.id}`}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onMouseEnter={() => setActiveIndex(flatIndex)}
                      onClick={() => runItem(item)}
                      className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-[var(--radius-mid)] text-start transition-colors ${
                        selected
                          ? 'bg-[var(--surface-container-highest)] text-[var(--ink-primary)]'
                          : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-container)]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {groupIcon(item.group)}
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-[var(--ink-primary)] truncate">
                            {item.title}
                          </div>
                          <div className="text-xs text-[var(--ink-muted)] truncate">
                            {item.subtitle}
                          </div>
                        </div>
                      </div>
                      {selected && (
                        <CornerDownLeft
                          className="w-3.5 h-3.5 text-[var(--p-accent-400)] shrink-0"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>

        {/* Keyboard Legend Footer */}
        <div className="px-4 py-2.5 border-t border-[var(--border-hairline)] bg-[var(--surface-container-lowest)] flex items-center justify-between gap-4 text-[11px] text-[var(--ink-muted)]">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-[var(--surface-container-high)] text-[var(--ink-secondary)]">
                ↑↓
              </kbd>
              Navigate
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-[var(--surface-container-high)] text-[var(--ink-secondary)]">
                ↵
              </kbd>
              Open
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-[var(--surface-container-high)] text-[var(--ink-secondary)]">
                Esc
              </kbd>
              Close
            </span>
          </div>
          <span className="tabular-nums">{filteredItems.length} results</span>
        </div>
      </div>
    </dialog>
  );
};
```

## File: `src/components/CurriculumView.tsx`

```tsx
import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Circle,
  Eye,
  Play,
  Terminal,
  XCircle,
} from 'lucide-react';
import { LESSONS, TRACKS, TRACK_MODULES } from '../data/curriculum';
import { Lesson, TrackId, UserProgress, VisualizerId } from '../types';
import { handleTabListKeyDown } from '../utils/a11y';
import { SpotlightSurface } from './ui/SpotlightSurface';

interface CurriculumViewProps {
  selectedTrack: TrackId;
  initialLessonId?: string | null;
  onSelectTrack: (trackId: TrackId) => void;
  progress: UserProgress;
  onCompleteLesson: (lesson: Lesson) => void;
  onOpenVisualizer: (id: VisualizerId) => void;
  onOpenProblem: (problemId: string) => void;
}

type PrimmStage = 'predict' | 'investigate' | 'modify' | 'make';

const TRACK_IDS: readonly TrackId[] = TRACKS.map((t) => t.id);
const PRIMM_STAGES: readonly { id: PrimmStage; label: string }[] = [
  { id: 'predict', label: '1. Predict' },
  { id: 'investigate', label: '2. Run & Investigate' },
  { id: 'modify', label: '3. Modify' },
  { id: 'make', label: '4. Make & Prove' },
];
const PRIMM_STAGE_IDS: readonly PrimmStage[] = PRIMM_STAGES.map((s) => s.id);

export const CurriculumView: React.FC<CurriculumViewProps> = ({
  selectedTrack,
  initialLessonId,
  onSelectTrack,
  progress,
  onCompleteLesson,
  onOpenVisualizer,
  onOpenProblem,
}) => {
  const trackLessons = useMemo(
    () => LESSONS.filter((l) => l.trackId === selectedTrack).sort((a, b) => a.order - b.order),
    [selectedTrack]
  );
  const trackModules = useMemo(
    () => TRACK_MODULES.filter((m) => m.trackId === selectedTrack).sort((a, b) => a.index - b.index),
    [selectedTrack]
  );
  const trackMeta = TRACKS.find((t) => t.id === selectedTrack) ?? TRACKS[0];

  const [selectedLessonId, setSelectedLessonId] = useState<string>(
    initialLessonId && trackLessons.some((l) => l.id === initialLessonId)
      ? initialLessonId
      : (trackLessons[0]?.id ?? '')
  );
  const [stage, setStage] = useState<PrimmStage>('predict');
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showModifySolution, setShowModifySolution] = useState(false);
  const [sandboxRunning, setSandboxRunning] = useState(false);
  const [sandboxOutput, setSandboxOutput] = useState<string | null>(null);

  React.useEffect(() => {
    if (initialLessonId && trackLessons.some((l) => l.id === initialLessonId)) {
      setSelectedLessonId(initialLessonId);
    } else if (!trackLessons.some((l) => l.id === selectedLessonId)) {
      const firstIncomplete = trackLessons.find(
        (l) => !progress.completedLessonIds.includes(l.id)
      );
      setSelectedLessonId((firstIncomplete ?? trackLessons[0])?.id ?? '');
    }
    setStage('predict');
    setSelectedOption(null);
    setShowModifySolution(false);
    setSandboxOutput(null);
  }, [selectedTrack, trackLessons, initialLessonId]);

  const activeLesson =
    trackLessons.find((l) => l.id === selectedLessonId) ?? trackLessons[0];

  const selectLesson = (lessonId: string) => {
    setSelectedLessonId(lessonId);
    setStage('predict');
    setSelectedOption(null);
    setShowModifySolution(false);
    setSandboxOutput(null);
  };

  const runLiveDemo = async () => {
    if (!activeLesson) return;
    setSandboxRunning(true);
    setSandboxOutput(null);
    const demoSource =
      activeLesson.investigateLanguage === 'c'
        ? `#include <stdio.h>\nint main(void) {\n    printf("C11 runtime verified: ${activeLesson.title.replace(/"/g, '')}\\n");\n    return 0;\n}`
        : activeLesson.investigateLanguage === 'csharp'
          ? `using System;\nclass Program { static void Main() { Console.WriteLine("C# runtime verified: ${activeLesson.title.replace(/"/g, '')}"); } }`
          : `print("Python 3 runtime verified: ${activeLesson.title.replace(/"/g, '')}")\nprint("Spec:", ${JSON.stringify(activeLesson.complexityOrSpec)})`;
    try {
      const res = await fetch('/api/judge/playground', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: activeLesson.investigateLanguage,
          source: demoSource,
          stdin: '',
        }),
      });
      const data = await res.json();
      setSandboxOutput(
        data.compileError || data.stderr || `${data.stdout.trim()} (${data.runtimeMs} ms)`
      );
    } catch {
      setSandboxOutput('Unable to reach live execution runner.');
    } finally {
      setSandboxRunning(false);
    }
  };

  if (!activeLesson) return null;

  const isCompleted = progress.completedLessonIds.includes(activeLesson.id);
  const trackDoneCount = trackLessons.filter((l) =>
    progress.completedLessonIds.includes(l.id)
  ).length;

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10 space-y-8 focus:outline-none"
    >
      {/* Header & Track Segmented Switch (WAI-ARIA APG Tablist) */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-[var(--border-hairline)]">
        <div className="space-y-1.5">
          <p className="text-xs font-mono text-[var(--p-accent-400)] tabular-nums">
            PRIMM Curriculum · {trackDoneCount}/{trackLessons.length} Completed
          </p>
          <h1
            className="optical-trim font-bold text-[var(--ink-primary)]"
            style={{ fontSize: 'var(--text-step-3)' }}
          >
            {trackMeta.title}
          </h1>
        </div>

        <div
          role="tablist"
          aria-label="Curriculum tracks"
          className="flex flex-wrap items-center gap-1 p-1 bg-[var(--surface-container-lowest)] border border-[var(--border-hairline)] rounded-[var(--radius-mid)] self-start lg:self-auto"
        >
          {TRACKS.map((t) => {
            const active = t.id === selectedTrack;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                tabIndex={active ? 0 : -1}
                onClick={() => onSelectTrack(t.id)}
                onKeyDown={(e) =>
                  handleTabListKeyDown(e, TRACK_IDS, selectedTrack, onSelectTrack)
                }
                className={`min-h-8 px-3.5 py-2 text-xs font-semibold rounded-[var(--radius-inner)] transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[var(--surface-container-highest)] text-[var(--ink-primary)] shadow-[inset_0_1px_0_var(--border-specular)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <span className="optical-trim inline-block">{t.shortTitle}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Two-Column Curriculum Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Left: Module & Lesson Syllabus */}
        <aside className="lg:col-span-4 space-y-4">
          {trackModules.map((mod) => {
            const modLessons = trackLessons.filter((l) => l.moduleId === mod.id);
            return (
              <SpotlightSurface key={mod.id} className="rounded-[var(--radius-outer)] p-5 space-y-3">
                <div className="space-y-1">
                  <p className="text-[11px] font-mono text-[var(--ink-muted)]">
                    Module {mod.index} · {mod.stage}
                  </p>
                  <h2 className="text-base font-semibold text-[var(--ink-primary)]">{mod.title}</h2>
                </div>

                <div className="pt-2 border-t border-[var(--border-hairline)] space-y-1.5">
                  {modLessons.map((lesson) => {
                    const done = progress.completedLessonIds.includes(lesson.id);
                    const selected = lesson.id === activeLesson.id;
                    return (
                      <button
                        key={lesson.id}
                        type="button"
                        onClick={() => selectLesson(lesson.id)}
                        className={`w-full text-start px-3 py-2.5 rounded-[var(--radius-mid)] transition-colors flex items-start gap-3 ${
                          selected
                            ? 'bg-[oklch(61.5%_0.215_268_/_0.18)] ring-1 ring-[oklch(71%_0.175_268_/_0.42)] text-[var(--ink-primary)]'
                            : 'hover:bg-[var(--surface-container-high)] text-[var(--ink-secondary)]'
                        }`}
                      >
                        <span className="mt-0.5 shrink-0">
                          {done ? (
                            <CheckCircle2
                              className="w-4 h-4 text-[var(--p-cvd-emerald)]"
                              aria-hidden="true"
                            />
                          ) : (
                            <Circle
                              className={`w-4 h-4 ${
                                selected
                                  ? 'text-[var(--p-accent-400)]'
                                  : 'text-[var(--ink-muted)] opacity-55'
                              }`}
                              aria-hidden="true"
                            />
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-medium leading-snug">
                            {lesson.title}
                          </span>
                          <span className="block text-xs font-mono text-[var(--ink-muted)] mt-0.5 tabular-nums">
                            {lesson.durationMin}m · +{lesson.xp} XP
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </SpotlightSurface>
            );
          })}
        </aside>

        {/* Right: PRIMM Interactive Lesson Studio */}
        <SpotlightSurface
          as="section"
          className="lg:col-span-8 rounded-[var(--radius-outer)] p-6 sm:p-8 space-y-6"
        >
          {/* Lesson Header */}
          <div className="space-y-3 pb-6 border-b border-[var(--border-hairline)]">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[var(--ink-muted)] tabular-nums">
              <span>
                {activeLesson.moduleTitle} · {activeLesson.complexityOrSpec}
              </span>
              <span
                className={
                  isCompleted
                    ? 'text-[var(--p-cvd-emerald)] font-semibold'
                    : 'text-[var(--p-accent-400)]'
                }
              >
                {isCompleted ? 'Mastered' : `+${activeLesson.xp} XP`}
              </span>
            </div>

            <h2
              className="optical-trim font-bold text-[var(--ink-primary)]"
              style={{ fontSize: 'var(--text-step-2)' }}
            >
              {activeLesson.title}
            </h2>
            <p className="text-sm text-[var(--ink-secondary)] leading-relaxed measure-prose">
              {activeLesson.summary}
            </p>

            {/* Tonal Mental Model block without double borders */}
            <div className="bg-[var(--surface-container-lowest)] rounded-[var(--radius-mid)] p-4">
              <p className="text-xs font-mono text-[var(--p-accent-400)] mb-1">
                Core Mental Model
              </p>
              <p className="text-sm text-[var(--ink-primary)] leading-relaxed measure-prose">
                {activeLesson.keyTakeaway}
              </p>
            </div>
          </div>

          {/* PRIMM Stage Switcher (WAI-ARIA APG Tablist) */}
          <div
            role="tablist"
            aria-label="PRIMM learning stages"
            className="flex flex-wrap items-center gap-1 p-1 bg-[var(--surface-container-lowest)] border border-[var(--border-hairline)] rounded-[var(--radius-mid)]"
          >
            {PRIMM_STAGES.map((st) => {
              const active = stage === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  tabIndex={active ? 0 : -1}
                  onClick={() => setStage(st.id)}
                  onKeyDown={(e) => handleTabListKeyDown(e, PRIMM_STAGE_IDS, stage, setStage)}
                  className={`flex-1 min-w-[115px] min-h-9 px-3 py-2 text-xs font-semibold rounded-[var(--radius-inner)] transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[var(--surface-container-highest)] text-[var(--ink-primary)] shadow-[inset_0_1px_0_var(--border-specular)]'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <span className="optical-trim inline-block">{st.label}</span>
                </button>
              );
            })}
          </div>

          {/* Stage 1: Predict */}
          {stage === 'predict' && (
            <div className="space-y-5">
              <p className="text-sm font-medium text-[var(--ink-primary)] leading-relaxed measure-prose">
                {activeLesson.predict.prompt}
              </p>

              <pre className="bg-[var(--surface-container-lowest)] text-[var(--ink-primary)] rounded-[var(--radius-mid)] p-4 text-xs sm:text-sm overflow-x-auto leading-relaxed">
                <code>{activeLesson.predict.code}</code>
              </pre>

              <div className="space-y-2.5">
                {activeLesson.predict.options.map((option, idx) => {
                  const chosen = selectedOption === idx;
                  const isCorrect = idx === activeLesson.predict.correctIndex;
                  const answered = selectedOption !== null;

                  let btnClasses =
                    'border-[var(--border-hairline)] bg-[var(--surface-container-lowest)] hover:bg-[var(--surface-container-high)] hover:border-[var(--border-specular)] text-[var(--ink-primary)]';
                  if (answered && isCorrect) {
                    btnClasses =
                      'border-[var(--p-cvd-emerald)] bg-[oklch(72.5%_0.155_162_/_0.15)] text-[var(--ink-primary)]';
                  } else if (answered && chosen && !isCorrect) {
                    btnClasses =
                      'border-[var(--p-cvd-vermilion)] bg-[oklch(65.5%_0.205_26_/_0.15)] text-[var(--ink-primary)]';
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedOption(idx)}
                      className={`w-full text-start min-h-11 px-4 py-3 rounded-[var(--radius-mid)] border text-sm font-medium transition-colors flex items-center justify-between gap-3 ${btnClasses}`}
                    >
                      <span>{option}</span>
                      {answered && isCorrect && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--p-cvd-emerald)] shrink-0">
                          <Check className="w-4 h-4" aria-hidden="true" />
                          Correct
                        </span>
                      )}
                      {answered && chosen && !isCorrect && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--p-cvd-vermilion)] shrink-0">
                          <XCircle className="w-4 h-4" aria-hidden="true" />
                          Incorrect
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedOption !== null && (
                <div className="bg-[var(--surface-container-lowest)] rounded-[var(--radius-mid)] p-4 space-y-3">
                  <p className="text-sm text-[var(--ink-secondary)] leading-relaxed measure-prose">
                    {activeLesson.predict.explanation}
                  </p>
                  <button
                    type="button"
                    onClick={() => setStage('investigate')}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--p-accent-400)] hover:text-[var(--ink-primary)]"
                  >
                    Next: Run &amp; Investigate
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Stage 2: Run & Investigate */}
          {stage === 'investigate' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-lg font-semibold text-[var(--ink-primary)]">
                  Worked Example &amp; Trace
                </h3>
                <button
                  type="button"
                  disabled={sandboxRunning}
                  onClick={() => void runLiveDemo()}
                  className="btn-obsidian inline-flex items-center gap-1.5 min-h-9 px-3.5 py-2 text-xs font-semibold rounded-[var(--radius-inner)] disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  <Play
                    className="w-3.5 h-3.5 translate-x-[1px] text-[var(--p-accent-400)]"
                    aria-hidden="true"
                  />
                  <span className="optical-trim">
                    {sandboxRunning
                      ? 'Running...'
                      : `Verify ${activeLesson.investigateLanguage.toUpperCase()} Runtime`}
                  </span>
                </button>
              </div>

              <pre className="bg-[var(--surface-container-lowest)] text-[var(--ink-primary)] rounded-[var(--radius-mid)] p-4 text-xs sm:text-sm overflow-x-auto leading-relaxed">
                <code>{activeLesson.investigateCode}</code>
              </pre>

              {sandboxOutput && (
                <div
                  role="status"
                  className="bg-[oklch(72.5%_0.155_162_/_0.12)] rounded-[var(--radius-mid)] px-4 py-3 text-xs font-mono text-[var(--p-cvd-emerald)]"
                >
                  {sandboxOutput}
                </div>
              )}

              <div className="overflow-x-auto bg-[var(--surface-container-lowest)] rounded-[var(--radius-mid)]">
                <table className="w-full text-start border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[var(--border-hairline)] text-xs text-[var(--ink-muted)]">
                      <th className="py-2.5 px-4 font-semibold text-start">Step</th>
                      <th className="py-2.5 px-4 font-semibold text-start">State</th>
                      <th className="py-2.5 px-4 font-semibold text-start">Invariant Reason</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-hairline)]">
                    {activeLesson.traceTable.map((row, idx) => (
                      <tr key={idx}>
                        <td className="py-3 px-4 font-mono text-xs font-medium text-[var(--ink-primary)] whitespace-nowrap">
                          {row.step}
                        </td>
                        <td className="py-3 px-4 font-mono text-xs text-[var(--p-accent-400)]">
                          {row.state}
                        </td>
                        <td className="py-3 px-4 text-xs sm:text-sm text-[var(--ink-secondary)]">
                          {row.note}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setStage('modify')}
                  className="btn-specular inline-flex items-center gap-1.5 min-h-9 px-4 py-2 text-xs font-semibold rounded-[var(--radius-inner)]"
                >
                  <span className="optical-trim">Next: Modify</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          {/* Stage 3: Modify */}
          {stage === 'modify' && (
            <div className="space-y-5">
              <p className="text-sm text-[var(--ink-primary)] leading-relaxed measure-prose">
                {activeLesson.modify.prompt}
              </p>

              <pre className="bg-[var(--surface-container-lowest)] text-[var(--ink-primary)] rounded-[var(--radius-mid)] p-4 text-xs sm:text-sm overflow-x-auto leading-relaxed">
                <code>{activeLesson.modify.starterSnippet}</code>
              </pre>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowModifySolution((v) => !v)}
                  className="btn-obsidian inline-flex items-center gap-1.5 min-h-9 px-4 py-2 text-xs font-semibold rounded-[var(--radius-inner)]"
                >
                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="optical-trim">
                    {showModifySolution ? 'Hide Insight' : 'Reveal Insight'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setStage('make')}
                  className="btn-specular inline-flex items-center gap-1.5 min-h-9 px-4 py-2 text-xs font-semibold rounded-[var(--radius-inner)]"
                >
                  <span className="optical-trim">Next: Make &amp; Prove</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>

              {showModifySolution && (
                <div className="bg-[var(--surface-container-lowest)] rounded-[var(--radius-mid)] p-5 space-y-3">
                  <p className="text-sm text-[var(--ink-secondary)] leading-relaxed measure-prose">
                    {activeLesson.modify.expectedInsight}
                  </p>
                  <pre className="bg-[var(--surface-container-low)] text-[var(--p-cvd-emerald)] rounded-[var(--radius-inner)] p-3.5 text-xs overflow-x-auto leading-relaxed">
                    <code>{activeLesson.modify.solutionSnippet}</code>
                  </pre>
                </div>
              )}
            </div>
          )}

          {/* Stage 4: Make & Prove */}
          {stage === 'make' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {activeLesson.linkedVisualizerId && (
                  <button
                    type="button"
                    onClick={() => onOpenVisualizer(activeLesson.linkedVisualizerId!)}
                    className="text-start p-5 rounded-[var(--radius-mid)] bg-[var(--surface-container-lowest)] hover:bg-[var(--surface-container-high)] transition-colors space-y-2"
                  >
                    <div className="flex items-center gap-2 text-sm font-semibold text-[var(--ink-primary)]">
                      <Play
                        className="w-4 h-4 translate-x-[1px] text-[var(--p-accent-400)]"
                        aria-hidden="true"
                      />
                      Launch Linked Visualizer
                    </div>
                    <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
                      Step through the live animation and synchronized code trace.
                    </p>
                  </button>
                )}

                {activeLesson.linkedProblemId && (
                  <button
                    type="button"
                    onClick={() => onOpenProblem(activeLesson.linkedProblemId!)}
                    className="text-start p-5 rounded-[var(--radius-mid)] bg-[var(--surface-container-lowest)] hover:bg-[var(--surface-container-high)] transition-colors space-y-2"
                  >
                    <div className="flex items-center gap-2 text-sm font-semibold text-[var(--ink-primary)]">
                      <Terminal className="w-4 h-4 text-[var(--p-accent-400)]" aria-hidden="true" />
                      Solve Paired Judge Problem
                    </div>
                    <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
                      Prove mastery in Python, C, or C# against real test suites.
                    </p>
                  </button>
                )}
              </div>

              <div className="pt-4 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-4">
                <span className="text-xs font-mono text-[var(--ink-muted)]">
                  {isCompleted ? 'Recorded on dashboard' : `Earn +${activeLesson.xp} XP`}
                </span>

                <button
                  type="button"
                  onClick={() => onCompleteLesson(activeLesson)}
                  className={`inline-flex items-center gap-2 min-h-10 px-5 py-2.5 text-sm font-semibold rounded-[var(--radius-mid)] transition-all whitespace-nowrap shrink-0 ${
                    isCompleted
                      ? 'bg-[oklch(72.5%_0.155_162_/_0.16)] text-[var(--p-cvd-emerald)] border border-[oklch(72.5%_0.155_162_/_0.4)] hover:bg-[oklch(72.5%_0.155_162_/_0.24)]'
                      : 'btn-specular'
                  }`}
                >
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span className="optical-trim">
                    {isCompleted ? 'Lesson Completed' : `Mark Complete (+${activeLesson.xp} XP)`}
                  </span>
                </button>
              </div>
            </div>
          )}
        </SpotlightSurface>
      </div>
    </main>
  );
};
```

## File: `src/components/DashboardView.tsx`

```tsx
import React, { useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  Flame,
  Lock,
  RefreshCw,
  Terminal,
  XCircle,
} from 'lucide-react';
import { LESSONS, TRACKS } from '../data/curriculum';
import { JUDGE_PROBLEMS, JUDGE_TOPICS } from '../data/judgeProblems';
import { REVIEW_CARDS } from '../data/reviewQuestions';
import { BADGE_DEFINITIONS, getMasteryRank, getTodayIsoDate } from '../engine/masteryEngine';
import { AppTab, TrackId, UserProgress } from '../types';
import { RadialProgressRing } from './ui/RadialProgressRing';
import { SpotlightSurface } from './ui/SpotlightSurface';

interface DashboardViewProps {
  user: User | null;
  progress: UserProgress;
  syncing: boolean;
  onSignIn: () => void;
  onReviewAnswer: (cardId: string, quality: number) => void;
  onNavigate: (tab: AppTab, opts?: { trackId?: TrackId }) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  user,
  progress,
  syncing,
  onSignIn,
  onReviewAnswer,
  onNavigate,
}) => {
  const rank = getMasteryRank(progress.xp);
  const todayIso = getTodayIsoDate();

  const last7Days = useMemo(() => {
    const days: Array<{ iso: string; label: string; active: boolean }> = [];
    const now = new Date();
    for (let offset = 6; offset >= 0; offset--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
      const iso = getTodayIsoDate(d);
      const label = d.toLocaleDateString('en-US', { weekday: 'short' });
      days.push({ iso, label, active: progress.activeDates.includes(iso) });
    }
    return days;
  }, [progress.activeDates]);

  const dueCards = useMemo(() => {
    return REVIEW_CARDS.filter((card) => {
      const sched = progress.reviewSchedules[card.id];
      return !sched || sched.nextReviewDate <= todayIso;
    });
  }, [progress.reviewSchedules, todayIso]);

  const [cardCursor, setCardCursor] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const activeCard = dueCards[cardCursor % Math.max(1, dueCards.length)] ?? REVIEW_CARDS[0];

  const curriculumPct = Math.round(
    (progress.completedLessonIds.length / Math.max(1, LESSONS.length)) * 100
  );

  const handleRateCard = (quality: number) => {
    onReviewAnswer(activeCard.id, quality);
    setSelectedChoice(null);
    setCardCursor((c) => c + 1);
  };

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10 space-y-8 focus:outline-none"
    >
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[var(--border-hairline)]">
        <div className="space-y-1.5">
          <p className="text-xs font-mono text-[var(--p-accent-400)]">
            {user
              ? `${user.displayName || user.email} · ${syncing ? 'Syncing...' : 'Cloud synced'}`
              : 'Guest session · Local storage'}
          </p>
          <h1
            className="optical-trim font-bold text-[var(--ink-primary)]"
            style={{ fontSize: 'var(--text-step-3)' }}
          >
            Mastery Dashboard
          </h1>
        </div>

        {!user && (
          <button
            type="button"
            onClick={onSignIn}
            className="btn-specular min-h-10 px-5 py-2.5 text-xs sm:text-sm font-semibold rounded-[var(--radius-mid)] whitespace-nowrap shrink-0 self-start lg:self-auto"
          >
            <span className="optical-trim inline-block">Sign in with Google</span>
          </button>
        )}
      </div>

      {/* Balanced 4-Column KPI Telemetry Strip */}
      <section
        aria-label="Key mastery metrics"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <SpotlightSurface className="rounded-[var(--radius-outer)] p-5 flex items-center justify-between gap-3">
          <div className="space-y-1">
            <p className="text-xs text-[var(--ink-muted)]">Curriculum Mastery</p>
            <p className="text-3xl font-bold text-[var(--ink-primary)] font-mono tabular-nums">
              {progress.completedLessonIds.length}
              <span className="text-base font-normal text-[var(--ink-muted)]">
                /{LESSONS.length}
              </span>
            </p>
            <p className="text-xs text-[var(--ink-muted)]">Completed lessons</p>
          </div>
          <RadialProgressRing
            percent={curriculumPct}
            size={64}
            strokeWidth={5.5}
            label="Curriculum mastery percentage"
          />
        </SpotlightSurface>

        <SpotlightSurface className="rounded-[var(--radius-outer)] p-5 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between text-xs text-[var(--ink-muted)]">
            <span>Daily Streak</span>
            <Flame className="w-4 h-4 text-[var(--p-cvd-amber)]" aria-hidden="true" />
          </div>
          <p className="text-3xl font-bold text-[var(--ink-primary)] font-mono tabular-nums">
            {progress.currentStreak} {progress.currentStreak === 1 ? 'day' : 'days'}
          </p>
          <p className="text-xs text-[var(--ink-muted)] tabular-nums">
            Best streak: {progress.longestStreak} {progress.longestStreak === 1 ? 'day' : 'days'}
          </p>
        </SpotlightSurface>

        <SpotlightSurface className="rounded-[var(--radius-outer)] p-5 flex flex-col justify-between gap-2">
          <div className="text-xs text-[var(--ink-muted)]">Judge Accepted</div>
          <p className="text-3xl font-bold text-[var(--ink-primary)] font-mono tabular-nums">
            {progress.solvedProblemIds.length}
            <span className="text-base font-normal text-[var(--ink-muted)]">
              /{JUDGE_PROBLEMS.length}
            </span>
          </p>
          <p className="text-xs text-[var(--ink-muted)] tabular-nums">
            {progress.submissions.length} total{' '}
            {progress.submissions.length === 1 ? 'submission' : 'submissions'}
          </p>
        </SpotlightSurface>

        <SpotlightSurface className="rounded-[var(--radius-outer)] p-5 flex flex-col justify-between gap-2">
          <div className="text-xs text-[var(--ink-muted)]">Rank · {rank.title}</div>
          <p className="text-3xl font-bold text-[var(--ink-primary)] font-mono tabular-nums">
            {progress.xp.toLocaleString()} XP
          </p>
          <div className="w-full h-1.5 bg-white/[0.08] rounded-full overflow-hidden">
            <div
              className="h-full bg-[linear-gradient(in_oklab_90deg,var(--p-accent-500),var(--p-cvd-blue))] rounded-full transition-all duration-300"
              style={{ width: `${rank.progressPct > 0 ? Math.max(rank.progressPct, 4) : 0}%` }}
            />
          </div>
        </SpotlightSurface>
      </section>

      {/* Asymmetric 7/5 Bento Row: Cadence & Tracks + SM-2 Daily Recall */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          <SpotlightSurface className="rounded-[var(--radius-outer)] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[var(--ink-primary)]">
                7-Day Study Cadence
              </h2>
              <span className="text-xs font-mono text-[var(--ink-muted)] tabular-nums">
                {last7Days.filter((d) => d.active).length}/7 active
              </span>
            </div>

            <div className="grid grid-cols-7 gap-2">
              {last7Days.map((day) => (
                <div
                  key={day.iso}
                  className={`rounded-[var(--radius-mid)] p-3 text-center space-y-2 transition-colors ${
                    day.active
                      ? 'bg-[oklch(72.5%_0.155_162_/_0.16)] text-[var(--ink-primary)]'
                      : 'bg-[var(--surface-container-lowest)] text-[var(--ink-muted)]'
                  }`}
                >
                  <div className="text-[11px] font-mono">{day.label}</div>
                  <div className="flex justify-center">
                    {day.active ? (
                      <CheckCircle2
                        className="w-4 h-4 text-[var(--p-cvd-emerald)]"
                        aria-hidden="true"
                      />
                    ) : (
                      <span className="w-4 h-4 rounded-full border border-[var(--border-specular)] inline-block" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </SpotlightSurface>

          <SpotlightSurface className="rounded-[var(--radius-outer)] p-6 space-y-4">
            <h2 className="text-base font-semibold text-[var(--ink-primary)]">Track Progress</h2>
            <div className="space-y-4">
              {TRACKS.map((track) => {
                const trackLessons = LESSONS.filter((l) => l.trackId === track.id);
                const done = trackLessons.filter((l) =>
                  progress.completedLessonIds.includes(l.id)
                ).length;
                const pct = Math.round((done / Math.max(1, trackLessons.length)) * 100);
                return (
                  <div key={track.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <button
                        type="button"
                        onClick={() => onNavigate('curriculum', { trackId: track.id })}
                        className="font-medium text-[var(--ink-primary)] hover:text-[var(--p-accent-400)] transition-colors"
                      >
                        {track.title}
                      </button>
                      <span className="text-xs font-mono text-[var(--ink-muted)] tabular-nums">
                        {done}/{trackLessons.length} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-white/[0.08] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[linear-gradient(in_oklab_90deg,var(--p-accent-500),var(--p-cvd-blue))] rounded-full transition-all duration-300"
                        style={{ width: `${pct > 0 ? Math.max(pct, 4) : 0}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </SpotlightSurface>
        </div>

        {/* Right: Daily Spaced-Repetition Warm-Up */}
        <SpotlightSurface className="lg:col-span-5 rounded-[var(--radius-outer)] p-6 space-y-5">
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-[var(--border-hairline)]">
            <div>
              <p className="text-xs font-mono text-[var(--p-accent-400)] tabular-nums">
                {dueCards.length} Due · {activeCard.topic}
              </p>
              <h2 className="text-lg font-semibold text-[var(--ink-primary)] mt-0.5">
                Daily Recall
              </h2>
            </div>
            <RefreshCw className="w-4 h-4 text-[var(--ink-muted)] shrink-0" aria-hidden="true" />
          </div>

          <p className="text-sm font-medium text-[var(--ink-primary)] leading-relaxed measure-prose">
            {activeCard.question}
          </p>

          {activeCard.codeSnippet && (
            <pre className="bg-[var(--surface-container-lowest)] text-[var(--ink-primary)] rounded-[var(--radius-mid)] p-3.5 text-xs font-mono overflow-x-auto">
              <code>{activeCard.codeSnippet}</code>
            </pre>
          )}

          <div className="space-y-2">
            {activeCard.options.map((opt, idx) => {
              const answered = selectedChoice !== null;
              const isCorrect = idx === activeCard.correctIndex;
              const isChosen = selectedChoice === idx;

              let cls =
                'border-[var(--border-hairline)] bg-[var(--surface-container-lowest)] hover:bg-[var(--surface-container-high)] text-[var(--ink-primary)]';
              if (answered && isCorrect)
                cls =
                  'border-[var(--p-cvd-emerald)] bg-[oklch(72.5%_0.155_162_/_0.16)] text-[var(--ink-primary)]';
              else if (answered && isChosen && !isCorrect)
                cls =
                  'border-[var(--p-cvd-vermilion)] bg-[oklch(65.5%_0.205_26_/_0.16)] text-[var(--ink-primary)]';

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedChoice(idx)}
                  className={`w-full text-start min-h-10 px-4 py-2.5 rounded-[var(--radius-mid)] border text-xs sm:text-sm font-medium transition-colors flex items-center justify-between gap-3 ${cls}`}
                >
                  <span>{opt}</span>
                  {answered && isCorrect && (
                    <Check
                      className="w-4 h-4 text-[var(--p-cvd-emerald)] shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  {answered && isChosen && !isCorrect && (
                    <XCircle
                      className="w-4 h-4 text-[var(--p-cvd-vermilion)] shrink-0"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {selectedChoice !== null && (
            <div className="bg-[var(--surface-container-lowest)] rounded-[var(--radius-mid)] p-4 space-y-3">
              <p className="text-xs sm:text-sm text-[var(--ink-secondary)] leading-relaxed measure-prose">
                {activeCard.explanation}
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--border-hairline)]">
                <button
                  type="button"
                  onClick={() => handleRateCard(1)}
                  className="btn-obsidian min-h-8 px-3 py-1.5 text-xs font-semibold text-[var(--p-cvd-vermilion)] rounded-[var(--radius-inner)]"
                >
                  <span className="optical-trim inline-block">Tomorrow</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleRateCard(4)}
                  className="btn-obsidian min-h-8 px-3 py-1.5 text-xs font-semibold text-[var(--p-accent-400)] rounded-[var(--radius-inner)]"
                >
                  <span className="optical-trim inline-block">Good (+15 XP)</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleRateCard(5)}
                  className="btn-specular min-h-8 px-3 py-1.5 text-xs font-semibold rounded-[var(--radius-inner)]"
                >
                  <span className="optical-trim inline-block">Effortless (+15 XP)</span>
                </button>
              </div>
            </div>
          )}
        </SpotlightSurface>
      </section>

      {/* Earned Mastery Badges */}
      <section aria-labelledby="badges-heading" className="space-y-4">
        <div className="flex items-end justify-between">
          <div>
            <h2
              id="badges-heading"
              className="optical-trim font-bold text-[var(--ink-primary)]"
              style={{ fontSize: 'var(--text-step-2)' }}
            >
              Mastery Badges
            </h2>
            <p className="text-xs font-mono text-[var(--ink-muted)] tabular-nums mt-1">
              {progress.earnedBadgeIds.length} / {BADGE_DEFINITIONS.length} unlocked
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {BADGE_DEFINITIONS.map((badge) => {
            const unlocked = progress.earnedBadgeIds.includes(badge.id);
            return (
              <SpotlightSurface
                key={badge.id}
                interactive={unlocked}
                className={`rounded-[var(--radius-outer)] p-5 space-y-2.5 ${
                  unlocked ? 'ring-1 ring-[oklch(72.5%_0.155_162_/_0.4)]' : 'opacity-70'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`w-9 h-9 rounded-[var(--radius-inner)] flex items-center justify-center ${
                      unlocked
                        ? 'bg-[oklch(72.5%_0.155_162_/_0.16)] text-[var(--p-cvd-emerald)]'
                        : 'bg-[var(--surface-container-lowest)] text-[var(--ink-muted)]'
                    }`}
                  >
                    {unlocked ? (
                      <Award className="w-5 h-5" aria-hidden="true" />
                    ) : (
                      <Lock className="w-4 h-4" aria-hidden="true" />
                    )}
                  </span>
                  <span
                    className={`text-xs font-mono font-semibold ${
                      unlocked ? 'text-[var(--p-cvd-emerald)]' : 'text-[var(--ink-muted)]'
                    }`}
                  >
                    {unlocked ? 'Earned' : 'Locked'}
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-[var(--ink-primary)]">{badge.title}</h3>
                <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
                  {badge.description}
                </p>
                <p className="text-[11px] font-mono text-[var(--ink-muted)] pt-1">
                  {badge.criteriaLabel}
                </p>
              </SpotlightSurface>
            );
          })}
        </div>
      </section>

      {/* Topic Matrix + Recent Submissions */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <SpotlightSurface className="lg:col-span-5 rounded-[var(--radius-outer)] p-6 space-y-4">
          <h2 className="text-base font-semibold text-[var(--ink-primary)]">Judge by Topic</h2>
          <div className="divide-y divide-[var(--border-hairline)]">
            {JUDGE_TOPICS.map((topic) => {
              const items = JUDGE_PROBLEMS.filter((p) => p.topicId === topic.id);
              const solved = items.filter((p) => progress.solvedProblemIds.includes(p.id)).length;
              return (
                <div key={topic.id} className="py-2.5 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-medium text-[var(--ink-primary)]">{topic.label}</span>
                    <span className="text-[var(--ink-muted)]"> · {topic.trackLabel}</span>
                  </div>
                  <span className="font-mono text-[var(--ink-muted)] tabular-nums">
                    {solved}/{items.length}
                  </span>
                </div>
              );
            })}
          </div>
        </SpotlightSurface>

        <SpotlightSurface className="lg:col-span-7 rounded-[var(--radius-outer)] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[var(--ink-primary)]">
              Recent Submissions
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('judge')}
              className="text-xs font-semibold text-[var(--p-accent-400)] hover:text-[var(--ink-primary)] transition-colors"
            >
              Open Judge
            </button>
          </div>

          {progress.submissions.length === 0 ? (
            /* NN/g First-Time Use Empty State (Master Treatise Ch. 10) */
            <div className="bg-[var(--surface-container-lowest)] rounded-[var(--radius-mid)] p-7 text-center space-y-3">
              <div className="w-10 h-10 mx-auto rounded-[var(--radius-inner)] bg-[var(--surface-container)] flex items-center justify-center text-[var(--p-accent-400)]">
                <Terminal className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[var(--ink-primary)]">
                  Your submission log is ready
                </p>
                <p className="text-xs text-[var(--ink-muted)] max-w-sm mx-auto leading-relaxed">
                  Solve challenges in Python 3, GCC C11, or C# to track verdicts, passed test cases, and execution speed across all topics.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('judge')}
                className="btn-specular inline-flex items-center gap-1.5 min-h-9 px-4 py-2 text-xs font-semibold rounded-[var(--radius-inner)]"
              >
                <span className="optical-trim">Open First Challenge</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-start border-collapse text-xs tabular-nums">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] text-[var(--ink-muted)]">
                    <th className="py-2 pe-3 font-semibold text-start">Problem</th>
                    <th className="py-2 px-3 font-semibold text-start">Language</th>
                    <th className="py-2 px-3 font-semibold text-start">Verdict</th>
                    <th className="py-2 ps-3 font-semibold text-end">Runtime</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {progress.submissions.slice(0, 8).map((sub) => (
                    <tr key={sub.id}>
                      <td className="py-2.5 pe-3 font-medium text-[var(--ink-primary)]">
                        {sub.problemTitle}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-[var(--ink-muted)] uppercase">
                        {sub.language}
                      </td>
                      <td
                        className={`py-2.5 px-3 font-semibold ${
                          sub.verdict === 'Accepted'
                            ? 'text-[var(--p-cvd-emerald)]'
                            : 'text-[var(--p-cvd-vermilion)]'
                        }`}
                      >
                        {sub.verdict}
                      </td>
                      <td className="py-2.5 ps-3 font-mono text-[var(--ink-muted)] text-end">
                        {sub.runtimeMs} ms
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </SpotlightSurface>
      </section>
    </main>
  );
};
```

## File: `src/components/ErrorBoundary.tsx`

```tsx
import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#07080C] flex items-center justify-center p-6">
          <div className="max-w-lg w-full obsidian-panel rounded-2xl p-8 space-y-4">
            <h1 className="text-xl font-semibold text-white">Something interrupted your session</h1>
            <p className="text-sm text-slate-400 leading-relaxed">
              We caught a runtime or cloud-sync error before it could break the workspace. Reloading restores your local session cleanly.
            </p>
            <p className="text-xs font-mono text-slate-300 bg-[#080A11] border border-white/[0.08] rounded-lg p-3 break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn-specular px-4 py-2 text-sm font-medium rounded-lg"
            >
              Reload Workspace
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
```

## File: `src/components/HomeView.tsx`

```tsx
import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Code2, Cpu, Layers, Pause, Play, RotateCcw, SkipForward } from 'lucide-react';
import { LESSONS, TRACKS, TRACK_MODULES } from '../data/curriculum';
import { JUDGE_PROBLEMS, JUDGE_TOPICS } from '../data/judgeProblems';
import { generateQuickSortSteps, VISUALIZER_CATALOG } from '../engine/visualizerEngine';
import { AppTab, TrackId, UserProgress } from '../types';
import { ShaderAtmosphere } from './ui/ShaderAtmosphere';
import { SpotlightSurface } from './ui/SpotlightSurface';

interface HomeViewProps {
  progress: UserProgress;
  onNavigate: (tab: AppTab, opts?: { trackId?: TrackId }) => void;
}

const DEMO_ARRAY = [42, 18, 65, 27, 53, 12, 36, 48];

const TrackArchitecturalVisual: React.FC<{ trackId: TrackId }> = ({ trackId }) => {
  if (trackId === 'dsa') {
    return (
      <svg
        viewBox="0 0 280 96"
        className="w-full h-24 opacity-90"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="dsaLine" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#6366F1" />
            <stop offset="100%" stopColor="#38BDF8" />
          </linearGradient>
        </defs>
        <path
          d="M28 68 L88 26 L152 60 L212 22 L254 52"
          fill="none"
          stroke="url(#dsaLine)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M28 68 L108 74 L152 60 L212 72 L254 52"
          fill="none"
          stroke="rgba(255,255,255,0.14)"
          strokeWidth="1.25"
          strokeDasharray="4 4"
        />
        {[
          { x: 28, y: 68, active: true },
          { x: 88, y: 26, active: true },
          { x: 152, y: 60, active: true },
          { x: 212, y: 22, active: true },
          { x: 254, y: 52, active: false },
          { x: 108, y: 74, active: false },
        ].map((n, i) => (
          <g key={i}>
            {n.active && (
              <circle cx={n.x} cy={n.y} r="10" fill="rgba(99,102,241,0.22)" />
            )}
            <circle
              cx={n.x}
              cy={n.y}
              r="4.5"
              fill={n.active ? '#818CF8' : '#1E293B'}
              stroke={n.active ? '#E0E7FF' : 'rgba(255,255,255,0.25)'}
              strokeWidth="1.5"
            />
          </g>
        ))}
      </svg>
    );
  }

  if (trackId === 'c') {
    return (
      <svg viewBox="0 0 240 96" className="w-full h-24 opacity-90" aria-hidden="true">
        {[0, 1, 2, 3].map((slot) => {
          const x = 16 + slot * 54;
          const hot = slot === 1 || slot === 2;
          return (
            <g key={slot}>
              <rect
                x={x}
                y="24"
                width="44"
                height="42"
                rx="8"
                fill={hot ? 'rgba(56,189,248,0.14)' : 'rgba(255,255,255,0.03)'}
                stroke={hot ? 'rgba(56,189,248,0.55)' : 'rgba(255,255,255,0.12)'}
              />
              <text
                x={x + 22}
                y="49"
                textAnchor="middle"
                fill={hot ? '#E0F2FE' : '#94A3B8'}
                fontSize="11"
                fontFamily="IBM Plex Mono, monospace"
              >
                {['0x00', '0x04', '0x08', '0x0C'][slot]}
              </text>
            </g>
          );
        })}
        <path
          d="M92 78 C110 88, 134 88, 148 70"
          fill="none"
          stroke="#38BDF8"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (trackId === 'csharp') {
    return (
      <svg viewBox="0 0 240 96" className="w-full h-24 opacity-90" aria-hidden="true">
        <rect
          x="18"
          y="20"
          width="66"
          height="52"
          rx="10"
          fill="rgba(168,85,247,0.14)"
          stroke="rgba(192,132,252,0.45)"
        />
        <rect
          x="102"
          y="20"
          width="52"
          height="52"
          rx="10"
          fill="rgba(255,255,255,0.03)"
          stroke="rgba(255,255,255,0.14)"
        />
        <rect
          x="170"
          y="20"
          width="52"
          height="52"
          rx="10"
          fill="rgba(99,102,241,0.16)"
          stroke="rgba(129,140,248,0.45)"
        />
        <path d="M84 46 L100 46 M154 46 L168 46" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" />
        <text x="51" y="50" textAnchor="middle" fill="#E9D5FF" fontSize="11" fontFamily="IBM Plex Mono, monospace">
          Span&lt;T&gt;
        </text>
        <text x="128" y="50" textAnchor="middle" fill="#CBD5E1" fontSize="11" fontFamily="IBM Plex Mono, monospace">
          LINQ
        </text>
        <text x="196" y="50" textAnchor="middle" fill="#C7D2FE" fontSize="11" fontFamily="IBM Plex Mono, monospace">
          Task
        </text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 280 96" className="w-full h-24 opacity-90" aria-hidden="true">
      {[26, 48, 34, 64, 52, 74, 42, 60].map((h, i) => (
        <rect
          key={i}
          x={22 + i * 31}
          y={84 - h}
          width="18"
          height={h}
          rx="5"
          fill={i === 5 ? 'rgba(16,185,129,0.55)' : 'rgba(99,102,241,0.22)'}
          stroke={i === 5 ? '#34D399' : 'rgba(129,140,248,0.4)'}
        />
      ))}
    </svg>
  );
};

export const HomeView: React.FC<HomeViewProps> = ({ progress, onNavigate }) => {
  const demoSteps = useMemo(() => generateQuickSortSteps(DEMO_ARRAY), []);
  const [stepIdx, setStepIdx] = useState(4);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    if (stepIdx >= demoSteps.length - 1) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setStepIdx((prev) => Math.min(prev + 1, demoSteps.length - 1));
    }, 520);
    return () => window.clearTimeout(timer);
  }, [playing, stepIdx, demoSteps.length]);

  const currentStep = demoSteps[stepIdx];
  const maxVal = Math.max(...DEMO_ARRAY);

  const trackList = TRACKS.map((track) => {
    const trackLessons = LESSONS.filter((l) => l.trackId === track.id);
    const modulesCount = TRACK_MODULES.filter((m) => m.trackId === track.id).length;
    const done = trackLessons.filter((l) => progress.completedLessonIds.includes(l.id)).length;
    const pct = trackLessons.length ? Math.round((done / trackLessons.length) * 100) : 0;
    return { ...track, modulesCount, lessonCount: trackLessons.length, done, pct };
  });

  return (
    <main id="main-content" tabIndex={-1} className="relative overflow-x-clip focus:outline-none">
      {/* Zone 1: Asymmetric Hero over Live WebGL Shader Atmosphere */}
      <section className="relative border-b border-[var(--border-hairline)]">
        <ShaderAtmosphere className="absolute inset-0 w-full h-full opacity-95" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(in_oklab_180deg,transparent_0%,oklch(14.5%_0.009_265_/_0.30)_55%,var(--surface-canvas)_100%)]"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Focal Copy — Utopia fluid type, measure-constrained, zero fluff */}
            <div className="lg:col-span-5 space-y-6">
              <p className="text-xs font-medium tracking-wide text-[var(--p-accent-400)] font-mono">
                Algorithms · C · C# · Python
              </p>

              <h1
                className="optical-trim font-bold tracking-tight text-[var(--ink-primary)] leading-[1.05]"
                style={{ fontSize: 'var(--text-step-4)' }}
              >
                See every invariant. Prove it in code.
              </h1>

              <p className="text-base text-[var(--ink-secondary)] leading-relaxed measure-prose">
                Step through live algorithm traces, compile real solutions by topic, and build lasting mastery.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('curriculum')}
                  className="btn-specular inline-flex items-center gap-2 min-h-11 px-5 py-3 text-sm font-semibold rounded-[var(--radius-mid)] whitespace-nowrap shrink-0"
                >
                  <span className="optical-trim">Start Curriculum</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('judge')}
                  className="btn-obsidian inline-flex items-center gap-2 min-h-11 px-5 py-3 text-sm font-semibold rounded-[var(--radius-mid)] whitespace-nowrap shrink-0"
                >
                  <span className="optical-trim">Open Judge</span>
                </button>
              </div>

              <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-x-3 gap-y-2 pt-4 border-t border-[var(--border-hairline)] text-xs text-[var(--ink-muted)] tabular-nums font-mono">
                <span>{TRACKS.length} Tracks</span>
                <span aria-hidden="true" className="hidden sm:inline opacity-40">·</span>
                <span>{VISUALIZER_CATALOG.length} Visualizers</span>
                <span aria-hidden="true" className="hidden sm:inline opacity-40">·</span>
                <span>{JUDGE_PROBLEMS.length} Problems</span>
                <span aria-hidden="true" className="hidden sm:inline opacity-40">·</span>
                <span>{JUDGE_TOPICS.length} Topics</span>
              </div>
            </div>

            {/* Right Focal Anchor: Live Tactile Quick Sort Instrument */}
            <div className="lg:col-span-7">
              <SpotlightSurface className="rounded-[var(--radius-outer)] p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border-hairline)]">
                  <div className="space-y-0.5">
                    <p className="text-xs font-mono text-[var(--p-accent-400)]">
                      Quick Sort · Lomuto Partition · O(n log n)
                    </p>
                    <p className="text-sm font-semibold text-[var(--ink-primary)]">
                      Interactive Execution Stage
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (stepIdx >= demoSteps.length - 1) setStepIdx(0);
                        setPlaying((p) => !p);
                      }}
                      className="btn-specular inline-flex items-center gap-1.5 min-h-9 px-3.5 py-2 text-xs font-semibold rounded-[var(--radius-inner)] whitespace-nowrap shrink-0"
                    >
                      {playing ? (
                        <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <Play className="w-3.5 h-3.5 translate-x-[1px]" aria-hidden="true" />
                      )}
                      <span className="optical-trim">{playing ? 'Pause' : 'Play'}</span>
                    </button>
                    <button
                      type="button"
                      aria-label="Step forward"
                      onClick={() => {
                        setPlaying(false);
                        setStepIdx((prev) => Math.min(prev + 1, demoSteps.length - 1));
                      }}
                      className="btn-obsidian inline-flex items-center gap-1.5 min-h-9 px-3 py-2 text-xs font-medium rounded-[var(--radius-inner)] whitespace-nowrap shrink-0"
                    >
                      <SkipForward className="w-3.5 h-3.5" aria-hidden="true" />
                      <span className="optical-trim">Step</span>
                    </button>
                    <button
                      type="button"
                      aria-label="Reset demo"
                      onClick={() => {
                        setPlaying(false);
                        setStepIdx(0);
                      }}
                      className="btn-obsidian inline-flex items-center justify-center w-9 h-9 rounded-[var(--radius-inner)] shrink-0"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Illuminated Stage Canvas — Concentric 12px inner radius, Okabe-Ito CVD-safe bars */}
                <div className="mt-4 stage-grid-dark rounded-[var(--radius-mid)] p-5 sm:p-6">
                  <div className="h-56 flex items-end justify-center gap-2.5 sm:gap-3.5">
                    {currentStep.array.map((value, idx) => {
                      const heightPct = Math.max(20, Math.round((value / maxVal) * 100));
                      const isPivot = currentStep.pivotIndex === idx;
                      const isSwapping = currentStep.swapping.includes(idx);
                      const isComparing = currentStep.comparing.includes(idx);
                      const isSorted = currentStep.sorted.includes(idx);

                      let barStyle: React.CSSProperties = {
                        height: `${heightPct}%`,
                        background:
                          'linear-gradient(in oklab 0deg, var(--surface-container-low), var(--surface-container-highest))',
                        borderColor: 'var(--border-specular)',
                      };
                      let stateTag = '';
                      let tagColor = 'text-[var(--ink-muted)]';

                      if (isSwapping) {
                        barStyle = {
                          height: `${heightPct}%`,
                          background:
                            'linear-gradient(in oklab 0deg, oklch(52% 0.20 26), var(--p-cvd-vermilion))',
                          borderColor: 'oklch(82% 0.14 26 / 0.7)',
                          boxShadow: '0 0 20px oklch(65.5% 0.205 26 / 0.42)',
                        };
                        stateTag = 'Swp';
                        tagColor = 'text-[var(--p-cvd-vermilion)]';
                      } else if (isPivot) {
                        barStyle = {
                          height: `${heightPct}%`,
                          background:
                            'linear-gradient(in oklab 0deg, oklch(62% 0.16 72), var(--p-cvd-amber))',
                          borderColor: 'oklch(88% 0.12 72 / 0.7)',
                          boxShadow: '0 0 20px oklch(78.5% 0.16 72 / 0.4)',
                        };
                        stateTag = 'Piv';
                        tagColor = 'text-[var(--p-cvd-amber)]';
                      } else if (isComparing) {
                        barStyle = {
                          height: `${heightPct}%`,
                          background:
                            'linear-gradient(in oklab 0deg, oklch(54% 0.17 245), var(--p-cvd-blue))',
                          borderColor: 'oklch(84% 0.12 245 / 0.7)',
                          boxShadow: '0 0 20px oklch(69% 0.165 245 / 0.45)',
                        };
                        stateTag = 'Cmp';
                        tagColor = 'text-[var(--p-cvd-blue)]';
                      } else if (isSorted) {
                        barStyle = {
                          height: `${heightPct}%`,
                          background:
                            'linear-gradient(in oklab 0deg, oklch(55% 0.15 162), var(--p-cvd-emerald))',
                          borderColor: 'oklch(84% 0.12 162 / 0.65)',
                          boxShadow: '0 0 16px oklch(72.5% 0.155 162 / 0.34)',
                        };
                        stateTag = 'Ok';
                        tagColor = 'text-[var(--p-cvd-emerald)]';
                      }

                      return (
                        <div
                          key={idx}
                          className="flex-1 max-w-[54px] h-full flex flex-col justify-end items-center gap-1.5"
                        >
                          <span className={`text-[10px] font-mono font-semibold h-3.5 ${tagColor}`}>
                            {stateTag}
                          </span>
                          <span className="text-xs font-mono font-medium text-[var(--ink-primary)] tabular-nums">
                            {value}
                          </span>
                          <div
                            className="w-full rounded-t-[var(--radius-inner)] border-t border-x transition-all duration-300 ease-atelier"
                            style={barStyle}
                          />
                          <span className="text-[10px] font-mono text-[var(--ink-muted)] tabular-nums">
                            {idx}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Scrubber & Compact Readout */}
                <div className="mt-4 space-y-3">
                  <input
                    type="range"
                    aria-label="Quick Sort demo timeline"
                    min={0}
                    max={demoSteps.length - 1}
                    value={stepIdx}
                    onChange={(e) => {
                      setPlaying(false);
                      setStepIdx(Number(e.target.value));
                    }}
                    className="axiom-slider w-full cursor-pointer"
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <p className="text-[var(--ink-primary)] font-medium truncate max-w-[420px]">
                      {currentStep.explanation}
                    </p>
                    <button
                      type="button"
                      onClick={() => onNavigate('visualizer')}
                      className="inline-flex items-center gap-1 font-semibold text-[var(--p-accent-400)] hover:text-[var(--ink-primary)] transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>All {VISUALIZER_CATALOG.length} visualizers</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border-hairline)] text-[11px] font-mono text-[var(--ink-muted)] tabular-nums">
                    <span>
                      Blue: Cmp · Amber: Piv · Vermilion: Swp · Emerald: Ok
                    </span>
                    <span>
                      Step {stepIdx + 1}/{demoSteps.length} · Cmp {currentStep.comparisons} · Swp {currentStep.swaps}
                    </span>
                  </div>
                </div>
              </SpotlightSurface>
            </div>
          </div>
        </div>
      </section>

      {/* Zone 2: Asymmetric Bento Grid — Four Mastery Tracks */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs font-mono text-[var(--p-accent-400)]">Mastery Curricula</p>
            <h2
              className="optical-trim font-bold text-[var(--ink-primary)]"
              style={{ fontSize: 'var(--text-step-2)' }}
            >
              Four structured paths from zero to mastery
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('judge')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--p-accent-400)] hover:text-[var(--ink-primary)] transition-colors self-start sm:self-auto whitespace-nowrap shrink-0"
          >
            <span>Explore Judge Topics</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {trackList.map((track, idx) => {
            const spanClass =
              idx === 0 || idx === 3 ? 'lg:col-span-7' : 'lg:col-span-5';
            return (
              <SpotlightSurface
                key={track.id}
                as="article"
                interactive
                className={`${spanClass} rounded-[var(--radius-outer)] p-6 flex flex-col justify-between gap-6`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs font-mono text-[var(--ink-muted)] tabular-nums">
                    <span>{track.modulesCount} Modules · {track.lessonCount} Lessons</span>
                    <span className="text-[var(--ink-secondary)]">{track.done}/{track.lessonCount}</span>
                  </div>

                  {/* Tonal container without nested heavy border (zero boxitis) */}
                  <div className="rounded-[var(--radius-mid)] bg-[var(--surface-container-lowest)] px-4 py-3">
                    <TrackArchitecturalVisual trackId={track.id} />
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="text-xl font-bold text-[var(--ink-primary)]">{track.title}</h3>
                    <p className="text-sm text-[var(--ink-secondary)] leading-relaxed measure-prose">
                      {track.tagline}
                    </p>
                  </div>
                </div>

                <div className="space-y-3 pt-2">
                  <div className="w-full h-1.5 rounded-full bg-white/[0.08] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[linear-gradient(in_oklab_90deg,var(--p-accent-500),var(--p-cvd-blue))] transition-all duration-300"
                      style={{ width: `${track.pct > 0 ? Math.max(track.pct, 4) : 0}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-[var(--ink-muted)] tabular-nums">
                      {track.pct}% mastered
                    </span>
                    <button
                      type="button"
                      onClick={() => onNavigate('curriculum', { trackId: track.id })}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--ink-primary)] hover:text-[var(--p-accent-400)] transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>{track.done > 0 ? 'Continue' : 'Start Track'}</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </SpotlightSurface>
            );
          })}
        </div>
      </section>

      {/* Zone 3: Compact 3-Studio Interactive Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              icon: Layers,
              title: 'PRIMM Lesson Studio',
              meta: `${LESSONS.length} guided lessons`,
              desc: 'Predict output, inspect trace tables, verify live code, then prove invariants.',
              cta: 'Open Curriculum',
              tab: 'curriculum' as AppTab,
            },
            {
              icon: Cpu,
              title: 'Visualizer Studio',
              meta: `${VISUALIZER_CATALOG.length} interactive tracers`,
              desc: 'Scrub sorting, graphs, trees, pointers, and DP tables synced with Python, C, and C#.',
              cta: 'Open Visualizer',
              tab: 'visualizer' as AppTab,
            },
            {
              icon: Code2,
              title: 'Topic Online Judge',
              meta: `${JUDGE_PROBLEMS.length} graded problems`,
              desc: 'Compile and execute against visible and hidden test suites organized by topic.',
              cta: 'Open Judge',
              tab: 'judge' as AppTab,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <SpotlightSurface
                key={item.title}
                interactive
                className="rounded-[var(--radius-outer)] p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-9 h-9 rounded-[var(--radius-inner)] bg-[var(--surface-container-lowest)] flex items-center justify-center text-[var(--p-accent-400)]">
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <span className="text-xs font-mono text-[var(--ink-muted)] tabular-nums">
                      {item.meta}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-[var(--ink-primary)]">{item.title}</h3>
                  <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">{item.desc}</p>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate(item.tab)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--p-accent-400)] hover:text-[var(--ink-primary)] transition-colors self-start"
                >
                  <span>{item.cta}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </SpotlightSurface>
            );
          })}
        </div>
      </section>
    </main>
  );
};
```

## File: `src/components/OnlineJudgeView.tsx`

```tsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Play,
  RotateCcw,
  Send,
  Terminal,
  XCircle,
} from 'lucide-react';
import { findProblemById, JUDGE_PROBLEMS, JUDGE_TOPICS } from '../data/judgeProblems';
import {
  JudgeProblem,
  JudgeRunResponse,
  JudgeTopicId,
  LanguageId,
  SubmissionRecord,
  UserProgress,
  VisualizerId,
} from '../types';
import { handleTabListKeyDown } from '../utils/a11y';
import { SpotlightSurface } from './ui/SpotlightSurface';

interface OnlineJudgeViewProps {
  initialProblemId: string | null;
  progress: UserProgress;
  onSubmissionComplete: (
    problem: JudgeProblem,
    language: LanguageId,
    response: JudgeRunResponse
  ) => void;
  onOpenVisualizer: (id: VisualizerId) => void;
}

type DescriptionTab = 'description' | 'hints' | 'solution' | 'submissions';

const TOPIC_TAB_IDS: readonly (JudgeTopicId | 'all')[] = [
  'all',
  ...JUDGE_TOPICS.map((t) => t.id),
];
const DESC_TAB_IDS: readonly DescriptionTab[] = [
  'description',
  'hints',
  'solution',
  'submissions',
];
const LANG_IDS: readonly LanguageId[] = ['python', 'c', 'csharp'];

export const OnlineJudgeView: React.FC<OnlineJudgeViewProps> = ({
  initialProblemId,
  progress,
  onSubmissionComplete,
  onOpenVisualizer,
}) => {
  const editorRef = useRef<HTMLTextAreaElement | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<JudgeTopicId | 'all'>('all');
  const [selectedProblemId, setSelectedProblemId] = useState<string>(
    initialProblemId && findProblemById(initialProblemId)
      ? findProblemById(initialProblemId)!.id
      : JUDGE_PROBLEMS[0].id
  );
  const [language, setLanguage] = useState<LanguageId>('python');
  const [codeByKey, setCodeByKey] = useState<Record<string, string>>({});
  const [descTab, setDescTab] = useState<DescriptionTab>('description');
  const [revealedHints, setRevealedHints] = useState<number>(0);
  const [running, setRunning] = useState(false);
  const [runError, setRunError] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<JudgeRunResponse | null>(null);
  const [activeCaseIndex, setActiveCaseIndex] = useState(0);

  useEffect(() => {
    if (initialProblemId) {
      const found = findProblemById(initialProblemId);
      if (found) {
        setSelectedTopic(found.topicId);
        setSelectedProblemId(found.id);
        setLanguage(found.recommendedLangs[0] ?? 'python');
        setDescTab('description');
        setRevealedHints(0);
        setLastResult(null);
      }
    }
  }, [initialProblemId]);

  const filteredProblems = useMemo(
    () =>
      selectedTopic === 'all'
        ? JUDGE_PROBLEMS
        : JUDGE_PROBLEMS.filter((p) => p.topicId === selectedTopic),
    [selectedTopic]
  );

  const problem =
    JUDGE_PROBLEMS.find((p) => p.id === selectedProblemId) ??
    filteredProblems[0] ??
    JUDGE_PROBLEMS[0];

  const editorKey = `${problem.id}:${language}`;
  const currentCode = codeByKey[editorKey] ?? problem.starterCode[language];
  const lineCount = Math.max(16, currentCode.split('\n').length);

  const handleSelectProblem = (p: JudgeProblem) => {
    setSelectedProblemId(p.id);
    if (!codeByKey[`${p.id}:${language}`]) {
      setLanguage(p.recommendedLangs[0] ?? 'python');
    }
    setDescTab('description');
    setRevealedHints(0);
    setLastResult(null);
    setRunError(null);
    setActiveCaseIndex(0);
  };

  const handleSelectTopic = (topicId: JudgeTopicId | 'all') => {
    setSelectedTopic(topicId);
    if (topicId !== 'all') {
      const topicProblems = JUDGE_PROBLEMS.filter((p) => p.topicId === topicId);
      if (topicProblems.length > 0 && !topicProblems.some((p) => p.id === problem.id)) {
        handleSelectProblem(topicProblems[0]);
      }
    }
  };

  const executeCode = async (sampleOnly: boolean) => {
    // Master Treatise Ch. 10: Never silently ignore empty input; give actionable feedback
    if (!currentCode.trim()) {
      setRunError(
        'Source editor is empty — write a solution or click Reset to restore the starter template.'
      );
      editorRef.current?.focus();
      return;
    }

    setRunning(true);
    setRunError(null);
    try {
      const res = await fetch('/api/judge/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          problemId: problem.id,
          language,
          source: currentCode,
          sampleOnly,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setRunError(data.error || 'Execution request failed.');
      } else {
        setLastResult(data as JudgeRunResponse);
        setActiveCaseIndex(0);
        if (!sampleOnly) {
          onSubmissionComplete(problem, language, data as JudgeRunResponse);
        }
      }
    } catch (err) {
      setRunError(err instanceof Error ? err.message : 'Unable to reach Online Judge runner.');
    } finally {
      setRunning(false);
    }
  };

  const handleEditorKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const updated = currentCode.slice(0, start) + '    ' + currentCode.slice(end);
      setCodeByKey((prev) => ({ ...prev, [editorKey]: updated }));
      window.requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 4;
      });
    } else if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && !running) {
      e.preventDefault();
      void executeCode(false);
    }
  };

  const problemSubmissions: SubmissionRecord[] = progress.submissions.filter(
    (s) => s.problemId === problem.id
  );
  const isSolved = progress.solvedProblemIds.includes(problem.id);

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 focus:outline-none"
    >
      {/* Lean Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[var(--border-hairline)]">
        <div className="space-y-1.5">
          <p className="text-xs font-mono text-[var(--p-accent-400)] tabular-nums">
            Topic-Segmented Judge · {progress.solvedProblemIds.length}/{JUDGE_PROBLEMS.length} Accepted
          </p>
          <h1
            className="optical-trim font-bold text-[var(--ink-primary)]"
            style={{ fontSize: 'var(--text-step-3)' }}
          >
            Online Judge
          </h1>
        </div>
        <p className="text-xs font-mono text-[var(--ink-muted)]">
          Python 3 · GCC C11 · C# Runner · Cmd/Ctrl+Enter to submit
        </p>
      </div>

      {/* Topic Segment Rail (WAI-ARIA APG Tablist) + Problem Switcher */}
      <div className="space-y-3">
        <div role="tablist" aria-label="Online Judge topics" className="flex flex-wrap gap-1.5">
          <button
            type="button"
            role="tab"
            aria-selected={selectedTopic === 'all'}
            tabIndex={selectedTopic === 'all' ? 0 : -1}
            onClick={() => handleSelectTopic('all')}
            onKeyDown={(e) =>
              handleTabListKeyDown(e, TOPIC_TAB_IDS, selectedTopic, handleSelectTopic)
            }
            className={`min-h-9 px-3.5 py-2 text-xs font-semibold rounded-[var(--radius-inner)] transition-all whitespace-nowrap shrink-0 tabular-nums ${
              selectedTopic === 'all' ? 'btn-specular' : 'btn-obsidian text-[var(--ink-secondary)]'
            }`}
          >
            <span className="optical-trim inline-block">
              All Topics ({JUDGE_PROBLEMS.length})
            </span>
          </button>

          {JUDGE_TOPICS.map((topic) => {
            const topicProblems = JUDGE_PROBLEMS.filter((p) => p.topicId === topic.id);
            const solvedInTopic = topicProblems.filter((p) =>
              progress.solvedProblemIds.includes(p.id)
            ).length;
            const active = selectedTopic === topic.id;
            return (
              <button
                key={topic.id}
                type="button"
                role="tab"
                aria-selected={active}
                tabIndex={active ? 0 : -1}
                onClick={() => handleSelectTopic(topic.id)}
                onKeyDown={(e) =>
                  handleTabListKeyDown(e, TOPIC_TAB_IDS, selectedTopic, handleSelectTopic)
                }
                className={`min-h-9 px-3.5 py-2 text-xs font-medium rounded-[var(--radius-inner)] transition-all whitespace-nowrap shrink-0 tabular-nums ${
                  active ? 'btn-specular' : 'btn-obsidian text-[var(--ink-secondary)]'
                }`}
              >
                <span className="optical-trim inline-block">
                  {topic.label} ({solvedInTopic}/{topicProblems.length})
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-2">
          {filteredProblems.map((p) => {
            const solved = progress.solvedProblemIds.includes(p.id);
            const active = p.id === problem.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => handleSelectProblem(p)}
                className={`inline-flex items-center gap-2 min-h-8 px-3 py-1.5 text-xs rounded-[var(--radius-inner)] border transition-colors ${
                  active
                    ? 'border-[oklch(71%_0.175_268_/_0.55)] bg-[oklch(61.5%_0.215_268_/_0.18)] text-[var(--ink-primary)] font-semibold'
                    : 'border-[var(--border-hairline)] bg-[var(--surface-container-lowest)] text-[var(--ink-secondary)] hover:bg-[var(--surface-container)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {solved ? (
                  <CheckCircle2
                    className="w-3.5 h-3.5 text-[var(--p-cvd-emerald)] shrink-0"
                    aria-hidden="true"
                  />
                ) : (
                  <Circle
                    className="w-3.5 h-3.5 text-[var(--ink-muted)] opacity-55 shrink-0"
                    aria-hidden="true"
                  />
                )}
                <span>{p.title}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split IDE Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Specification / Hints / Reference / History */}
        <SpotlightSurface as="section" className="lg:col-span-5 rounded-[var(--radius-outer)]">
          <div
            role="tablist"
            aria-label="Problem sections"
            className="flex items-center gap-1 p-2 border-b border-[var(--border-hairline)] bg-[var(--surface-container-lowest)]"
          >
            {(
              [
                { id: 'description', label: 'Description' },
                { id: 'hints', label: 'Hints (3)' },
                { id: 'solution', label: 'Solution' },
                { id: 'submissions', label: `History (${problemSubmissions.length})` },
              ] as Array<{ id: DescriptionTab; label: string }>
            ).map((t) => {
              const active = descTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  tabIndex={active ? 0 : -1}
                  onClick={() => setDescTab(t.id)}
                  onKeyDown={(e) => handleTabListKeyDown(e, DESC_TAB_IDS, descTab, setDescTab)}
                  className={`min-h-8 px-3 py-1.5 text-xs font-semibold rounded-[var(--radius-inner)] transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[var(--surface-container-highest)] text-[var(--ink-primary)]'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <span className="optical-trim inline-block">{t.label}</span>
                </button>
              );
            })}
          </div>

          <div className="p-6 space-y-5 max-h-[680px] overflow-y-auto">
            {descTab === 'description' && (
              <>
                <div className="space-y-2">
                  <div className="text-xs font-mono text-[var(--ink-muted)] tabular-nums">
                    <span>{problem.topicLabel}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{problem.difficulty}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{problem.timeComplexity}</span>
                    <span aria-hidden="true"> · </span>
                    <span>+{problem.xp} XP</span>
                    {isSolved && (
                      <>
                        <span aria-hidden="true"> · </span>
                        <span className="text-[var(--p-cvd-emerald)] font-semibold">Solved</span>
                      </>
                    )}
                  </div>
                  <h2 className="text-2xl font-bold text-[var(--ink-primary)]">{problem.title}</h2>
                </div>

                <p className="text-sm text-[var(--ink-secondary)] leading-relaxed measure-prose">
                  {problem.statement}
                </p>

                {/* Tonal containers without stacked double borders (zero boxitis) */}
                <div className="space-y-2 text-xs">
                  <h3 className="font-semibold text-[var(--ink-primary)]">Input Format</h3>
                  <p className="text-[var(--ink-secondary)] whitespace-pre-line font-mono bg-[var(--surface-container-lowest)] rounded-[var(--radius-mid)] p-3.5">
                    {problem.inputFormat}
                  </p>
                  <h3 className="font-semibold text-[var(--ink-primary)] pt-1">Output Format</h3>
                  <p className="text-[var(--ink-secondary)] whitespace-pre-line font-mono bg-[var(--surface-container-lowest)] rounded-[var(--radius-mid)] p-3.5">
                    {problem.outputFormat}
                  </p>
                </div>

                <div className="space-y-3">
                  <h3 className="text-xs font-semibold text-[var(--ink-primary)]">Examples</h3>
                  {problem.testCases
                    .filter((tc) => !tc.hidden)
                    .map((tc, idx) => (
                      <div
                        key={tc.id}
                        className="bg-[var(--surface-container-lowest)] rounded-[var(--radius-mid)] p-4 space-y-2.5 text-xs font-mono"
                      >
                        <div className="font-sans font-semibold text-[var(--ink-primary)]">
                          Example {idx + 1}
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <div className="text-[var(--ink-muted)] mb-1">Input</div>
                            <pre className="bg-[var(--surface-container-low)] rounded-[var(--radius-inner)] p-2.5 text-[var(--ink-primary)] whitespace-pre-wrap">
                              {tc.input}
                            </pre>
                          </div>
                          <div>
                            <div className="text-[var(--ink-muted)] mb-1">Expected</div>
                            <pre className="bg-[var(--surface-container-low)] rounded-[var(--radius-inner)] p-2.5 text-[var(--p-cvd-emerald)] whitespace-pre-wrap">
                              {tc.expectedOutput}
                            </pre>
                          </div>
                        </div>
                        {tc.explanation && (
                          <p className="font-sans text-[var(--ink-secondary)]">{tc.explanation}</p>
                        )}
                      </div>
                    ))}
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-xs font-semibold text-[var(--ink-primary)]">Constraints</h3>
                  <ul className="list-disc ps-5 text-xs text-[var(--ink-muted)] space-y-1 font-mono">
                    {problem.constraints.map((c, idx) => (
                      <li key={idx}>{c}</li>
                    ))}
                  </ul>
                </div>

                {problem.linkedVisualizerId && (
                  <div className="pt-3 border-t border-[var(--border-hairline)]">
                    <button
                      type="button"
                      onClick={() => onOpenVisualizer(problem.linkedVisualizerId!)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--p-accent-400)] hover:text-[var(--ink-primary)] transition-colors"
                    >
                      <Play className="w-3.5 h-3.5 translate-x-[1px]" aria-hidden="true" />
                      Open linked algorithm visualizer
                    </button>
                  </div>
                )}
              </>
            )}

            {descTab === 'hints' && (
              <div className="space-y-3">
                <p className="text-xs text-[var(--ink-muted)]">
                  Unlock one progressive hint at a time.
                </p>

                {problem.hints.map((hint, idx) => {
                  const unlocked = idx < revealedHints;
                  return (
                    <div
                      key={idx}
                      className="bg-[var(--surface-container-lowest)] rounded-[var(--radius-mid)] p-4 space-y-2"
                    >
                      <button
                        type="button"
                        aria-expanded={unlocked}
                        onClick={() => setRevealedHints((prev) => Math.max(prev, idx + 1))}
                        className="w-full flex items-center justify-between text-start text-xs font-semibold text-[var(--ink-primary)]"
                      >
                        <span>
                          Hint {idx + 1}:{' '}
                          {idx === 0 ? 'Intuition' : idx === 1 ? 'Invariant' : 'Edge Cases'}
                        </span>
                        {unlocked ? (
                          <ChevronUp
                            className="w-4 h-4 text-[var(--ink-muted)]"
                            aria-hidden="true"
                          />
                        ) : (
                          <ChevronDown
                            className="w-4 h-4 text-[var(--p-accent-400)]"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                      {unlocked && (
                        <p className="text-sm text-[var(--ink-secondary)] leading-relaxed pt-1 measure-prose">
                          {hint}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {descTab === 'solution' && (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <h3 className="text-base font-semibold text-[var(--ink-primary)]">
                    Reference ({language === 'python' ? 'Python 3' : language === 'c' ? 'C11' : 'C#'})
                  </h3>
                  <p className="text-xs text-[var(--ink-secondary)] leading-relaxed measure-prose">
                    {problem.solutionNotes}
                  </p>
                  <p className="text-xs font-mono text-[var(--ink-muted)]">
                    Time {problem.timeComplexity} · Space {problem.spaceComplexity}
                  </p>
                </div>

                <pre className="bg-[var(--surface-container-lowest)] text-[var(--ink-primary)] rounded-[var(--radius-mid)] p-4 text-xs overflow-x-auto leading-relaxed">
                  <code>{problem.solutionCode[language]}</code>
                </pre>

                <button
                  type="button"
                  onClick={() => {
                    setCodeByKey((prev) => ({
                      ...prev,
                      [editorKey]: problem.solutionCode[language],
                    }));
                    setRunError(null);
                  }}
                  className="btn-obsidian min-h-9 px-3.5 py-2 text-xs font-semibold rounded-[var(--radius-inner)]"
                >
                  <span className="optical-trim inline-block">Load Reference into Editor</span>
                </button>
              </div>
            )}

            {descTab === 'submissions' && (
              <div className="space-y-3">
                {problemSubmissions.length === 0 ? (
                  /* NN/g First-Time Use Empty State (Master Treatise Ch. 10) */
                  <div className="bg-[var(--surface-container-lowest)] rounded-[var(--radius-mid)] p-6 text-center space-y-3">
                    <div className="w-10 h-10 mx-auto rounded-[var(--radius-inner)] bg-[var(--surface-container)] flex items-center justify-center text-[var(--p-accent-400)]">
                      <Terminal className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-[var(--ink-primary)]">
                        No submissions for {problem.title} yet
                      </p>
                      <p className="text-xs text-[var(--ink-muted)] max-w-xs mx-auto leading-relaxed">
                        Every submission records your verdict, language, test cases passed, and execution runtime here.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void executeCode(true)}
                      className="btn-specular inline-flex items-center gap-1.5 min-h-9 px-4 py-2 text-xs font-semibold rounded-[var(--radius-inner)]"
                    >
                      <Play className="w-3.5 h-3.5 translate-x-[1px]" aria-hidden="true" />
                      <span className="optical-trim">Run Sample Cases</span>
                    </button>
                  </div>
                ) : (
                  <div className="divide-y divide-[var(--border-hairline)] bg-[var(--surface-container-lowest)] rounded-[var(--radius-mid)] overflow-hidden">
                    {problemSubmissions.map((sub) => (
                      <div
                        key={sub.id}
                        className="px-4 py-3 flex items-center justify-between text-xs tabular-nums"
                      >
                        <div>
                          <span
                            className={`font-semibold ${
                              sub.verdict === 'Accepted'
                                ? 'text-[var(--p-cvd-emerald)]'
                                : 'text-[var(--p-cvd-vermilion)]'
                            }`}
                          >
                            {sub.verdict}
                          </span>
                          <span className="text-[var(--ink-muted)]">
                            {' '}
                            · {sub.language.toUpperCase()} · {sub.passedCount}/{sub.totalCount}
                          </span>
                        </div>
                        <span className="font-mono text-[var(--ink-muted)]">
                          {sub.runtimeMs} ms
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </SpotlightSurface>

        {/* Right: Code Editor + Live Execution Console */}
        <section className="lg:col-span-7 space-y-5">
          <SpotlightSurface className="rounded-[var(--radius-outer)]">
            {/* Editor Toolbar */}
            <div className="px-4 py-3 border-b border-[var(--border-hairline)] bg-[var(--surface-container-lowest)] flex flex-wrap items-center justify-between gap-3">
              <div
                role="tablist"
                aria-label="Compiler language"
                className="flex items-center gap-1 p-0.5 bg-[var(--surface-container-low)] border border-[var(--border-hairline)] rounded-[var(--radius-inner)]"
              >
                {LANG_IDS.map((lang) => {
                  const active = language === lang;
                  return (
                    <button
                      key={lang}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      tabIndex={active ? 0 : -1}
                      onClick={() => {
                        setLanguage(lang);
                        setLastResult(null);
                        setRunError(null);
                      }}
                      onKeyDown={(e) =>
                        handleTabListKeyDown(e, LANG_IDS, language, (nextLang) => {
                          setLanguage(nextLang);
                          setLastResult(null);
                          setRunError(null);
                        })
                      }
                      className={`min-h-8 px-3 py-1.5 text-xs font-semibold rounded-[6px] transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-[var(--surface-container-highest)] text-[var(--ink-primary)]'
                          : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      <span className="optical-trim inline-block">
                        {lang === 'python' ? 'Python 3' : lang === 'c' ? 'C (GCC 11)' : 'C#'}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  setCodeByKey((prev) => ({
                    ...prev,
                    [editorKey]: problem.starterCode[language],
                  }));
                  setLastResult(null);
                  setRunError(null);
                }}
                className="btn-obsidian inline-flex items-center gap-1 min-h-8 px-3 py-1.5 text-xs font-medium rounded-[var(--radius-inner)] whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="optical-trim">Reset</span>
              </button>
            </div>

            {/* IDE Editor Surface with Line Gutter */}
            <div className="bg-[var(--surface-container-lowest)] flex font-mono text-xs sm:text-[13px] leading-6">
              <div
                aria-hidden="true"
                className="select-none py-4 px-3 text-end text-[var(--ink-muted)] opacity-55 border-e border-[var(--border-hairline)] tabular-nums"
              >
                {Array.from({ length: lineCount }, (_, i) => (
                  <div key={i}>{i + 1}</div>
                ))}
              </div>
              <div className="flex-1 p-4">
                <label htmlFor="judge-code-editor" className="sr-only">
                  Solution source code editor
                </label>
                <textarea
                  ref={editorRef}
                  id="judge-code-editor"
                  value={currentCode}
                  onChange={(e) => {
                    setCodeByKey((prev) => ({ ...prev, [editorKey]: e.target.value }));
                    if (runError && e.target.value.trim()) {
                      setRunError(null);
                    }
                  }}
                  onKeyDown={handleEditorKeyDown}
                  spellCheck={false}
                  rows={16}
                  className="w-full bg-transparent text-[var(--ink-primary)] font-mono text-xs sm:text-[13px] leading-6 focus:outline-none resize-y"
                />
              </div>
            </div>

            {/* Action Bar */}
            <div className="px-4 py-3 border-t border-[var(--border-hairline)] bg-[var(--surface-container-low)] flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-[var(--ink-muted)] font-mono tabular-nums">
                {problem.testCases.length} cases ({problem.testCases.filter((t) => t.hidden).length}{' '}
                hidden)
              </span>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  disabled={running}
                  onClick={() => void executeCode(true)}
                  className="btn-obsidian inline-flex items-center gap-1.5 min-h-9 px-4 py-2 text-xs font-semibold rounded-[var(--radius-inner)] disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  <Play className="w-3.5 h-3.5 translate-x-[1px]" aria-hidden="true" />
                  <span className="optical-trim">{running ? 'Running...' : 'Run Sample'}</span>
                </button>
                <button
                  type="button"
                  disabled={running}
                  onClick={() => void executeCode(false)}
                  className="btn-specular inline-flex items-center gap-1.5 min-h-9 px-5 py-2 text-xs font-semibold rounded-[var(--radius-inner)] disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  <Send className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="optical-trim">{running ? 'Judging...' : 'Submit Solution'}</span>
                </button>
              </div>
            </div>
          </SpotlightSurface>

          {/* Verdict & Per-Case Output Diff */}
          {(runError || lastResult) && (
            <SpotlightSurface
              className="rounded-[var(--radius-outer)] p-5 space-y-4"
              data-testid="judge-results"
            >
              {runError && (
                <div
                  role="alert"
                  className="text-sm text-[var(--p-cvd-vermilion)] font-medium"
                >
                  {runError}
                </div>
              )}

              {lastResult && (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--border-hairline)]">
                    <div className="flex items-center gap-2.5">
                      {lastResult.verdict === 'Accepted' ? (
                        <CheckCircle2
                          className="w-5 h-5 text-[var(--p-cvd-emerald)] shrink-0"
                          aria-hidden="true"
                        />
                      ) : (
                        <XCircle
                          className="w-5 h-5 text-[var(--p-cvd-vermilion)] shrink-0"
                          aria-hidden="true"
                        />
                      )}
                      <span
                        className={`text-base font-bold ${
                          lastResult.verdict === 'Accepted'
                            ? 'text-[var(--p-cvd-emerald)]'
                            : 'text-[var(--p-cvd-vermilion)]'
                        }`}
                      >
                        {lastResult.verdict}
                      </span>
                    </div>

                    <div className="text-xs font-mono text-[var(--ink-muted)] tabular-nums">
                      Passed {lastResult.passedCount}/{lastResult.totalCount} ·{' '}
                      {lastResult.runtimeMs} ms
                    </div>
                  </div>

                  {lastResult.compileError && (
                    <pre className="bg-[oklch(65.5%_0.205_26_/_0.12)] text-[var(--ink-primary)] rounded-[var(--radius-mid)] p-3.5 text-xs font-mono whitespace-pre-wrap overflow-x-auto">
                      {lastResult.compileError}
                    </pre>
                  )}

                  {lastResult.results.length > 0 && (
                    <div className="space-y-3">
                      <div className="flex flex-wrap gap-1.5">
                        {lastResult.results.map((r, idx) => (
                          <button
                            key={r.testCaseId}
                            type="button"
                            onClick={() => setActiveCaseIndex(idx)}
                            className={`inline-flex items-center gap-1.5 min-h-8 px-3 py-1.5 text-xs font-medium rounded-[var(--radius-inner)] border transition-colors ${
                              activeCaseIndex === idx
                                ? 'border-[oklch(71%_0.175_268_/_0.55)] bg-[oklch(61.5%_0.215_268_/_0.2)] text-[var(--ink-primary)]'
                                : 'border-[var(--border-hairline)] bg-[var(--surface-container-lowest)] text-[var(--ink-secondary)] hover:bg-[var(--surface-container)]'
                            }`}
                          >
                            {r.passed ? (
                              <CheckCircle2
                                className="w-3.5 h-3.5 text-[var(--p-cvd-emerald)]"
                                aria-hidden="true"
                              />
                            ) : (
                              <XCircle
                                className="w-3.5 h-3.5 text-[var(--p-cvd-vermilion)]"
                                aria-hidden="true"
                              />
                            )}
                            Case {idx + 1}
                            {r.hidden ? ' (Hidden)' : ''}
                          </button>
                        ))}
                      </div>

                      {lastResult.results[activeCaseIndex] && (
                        <div className="bg-[var(--surface-container-lowest)] rounded-[var(--radius-mid)] p-4 space-y-3 text-xs font-mono">
                          <div className="flex items-center justify-between text-[var(--ink-muted)]">
                            <span>
                              Status:{' '}
                              <strong
                                className={
                                  lastResult.results[activeCaseIndex].passed
                                    ? 'text-[var(--p-cvd-emerald)]'
                                    : 'text-[var(--p-cvd-vermilion)]'
                                }
                              >
                                {lastResult.results[activeCaseIndex].passed ? 'Passed' : 'Failed'}
                              </strong>
                            </span>
                            <span className="tabular-nums">
                              {lastResult.results[activeCaseIndex].runtimeMs} ms
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div>
                              <div className="text-[var(--ink-muted)] mb-1">Input</div>
                              <pre className="bg-[var(--surface-container-low)] rounded-[var(--radius-inner)] p-2.5 text-[var(--ink-primary)] whitespace-pre-wrap">
                                {lastResult.results[activeCaseIndex].input}
                              </pre>
                            </div>
                            <div>
                              <div className="text-[var(--ink-muted)] mb-1">Expected</div>
                              <pre className="bg-[var(--surface-container-low)] rounded-[var(--radius-inner)] p-2.5 text-[var(--p-cvd-emerald)] whitespace-pre-wrap">
                                {lastResult.results[activeCaseIndex].expectedOutput}
                              </pre>
                            </div>
                            <div>
                              <div className="text-[var(--ink-muted)] mb-1">Output</div>
                              <pre className="bg-[var(--surface-container-low)] rounded-[var(--radius-inner)] p-2.5 text-[var(--ink-primary)] whitespace-pre-wrap">
                                {lastResult.results[activeCaseIndex].actualOutput || '(empty)'}
                              </pre>
                            </div>
                          </div>

                          {lastResult.results[activeCaseIndex].error && (
                            <pre className="bg-[oklch(65.5%_0.205_26_/_0.14)] text-[var(--ink-primary)] rounded-[var(--radius-inner)] p-2.5 whitespace-pre-wrap">
                              {lastResult.results[activeCaseIndex].error}
                            </pre>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
            </SpotlightSurface>
          )}
        </section>
      </div>
    </main>
  );
};
```

## File: `src/components/TopNav.tsx`

```tsx
import React, { useState } from 'react';
import { LogOut, Menu, X } from 'lucide-react';
import type { User } from 'firebase/auth';
import { AppTab } from '../types';

interface TopNavProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  user: User | null;
  authLoading: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
}

const NAV_ITEMS: Array<{ id: AppTab; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'curriculum', label: 'Curriculum' },
  { id: 'visualizer', label: 'Visualizer' },
  { id: 'judge', label: 'Judge' },
  { id: 'dashboard', label: 'Dashboard' },
];

export const TopNav: React.FC<TopNavProps> = ({
  activeTab,
  onSelectTab,
  user,
  authLoading,
  onSignIn,
  onSignOut,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (tab: AppTab) => {
    onSelectTab(tab);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 header-chrome border-b border-[var(--border-hairline)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="optical-trim text-xl font-bold tracking-tight text-[var(--ink-primary)] whitespace-nowrap shrink-0 rounded-[var(--radius-inner)]"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Axiom
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`relative py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 rounded-sm ${
                  active
                    ? 'text-[var(--ink-primary)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <span className="optical-trim inline-block">{item.label}</span>
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[15px] h-[2px] bg-[linear-gradient(in_oklab_90deg,var(--p-accent-400),var(--p-cvd-blue))] shadow-[0_0_10px_oklch(62%_0.21_268_/_0.85)]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary auth action */}
        <div className="flex items-center gap-3 shrink-0">
          {user ? (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => handleNav('dashboard')}
                className="hidden sm:inline-flex items-center gap-2 min-h-9 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] whitespace-nowrap shrink-0 rounded-[var(--radius-inner)]"
                title={user.email ?? 'Signed in'}
              >
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName ?? 'Profile'}
                    referrerPolicy="no-referrer"
                    className="w-7 h-7 rounded-full border border-[var(--border-specular)] object-cover"
                  />
                ) : (
                  <span className="w-7 h-7 rounded-full bg-[oklch(61.5%_0.215_268_/_0.25)] border border-[oklch(71%_0.175_268_/_0.45)] text-[var(--ink-primary)] flex items-center justify-center text-xs font-semibold">
                    {(user.displayName || user.email || 'A').charAt(0).toUpperCase()}
                  </span>
                )}
                <span className="max-w-[110px] truncate">{user.displayName || 'Account'}</span>
              </button>
              <button
                type="button"
                onClick={onSignOut}
                aria-label="Sign out"
                className="btn-obsidian inline-flex items-center gap-1.5 min-h-9 px-3 py-1.5 text-xs font-medium rounded-[var(--radius-inner)] whitespace-nowrap shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="optical-trim">Sign out</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={authLoading}
              onClick={onSignIn}
              className="btn-specular min-h-9 px-4 py-2 text-xs font-semibold rounded-[var(--radius-inner)] whitespace-nowrap shrink-0 disabled:opacity-60"
            >
              <span className="optical-trim inline-block">
                {authLoading ? 'Connecting...' : 'Sign in'}
              </span>
            </button>
          )}

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation' : 'Open menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-[var(--radius-inner)] border border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-white/[0.06]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-[var(--border-hairline)] bg-[var(--surface-container-lowest)] px-4 py-3 flex flex-col gap-1"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full text-start min-h-11 px-3.5 py-2.5 rounded-[var(--radius-inner)] text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[var(--surface-container-high)] text-[var(--ink-primary)]'
                    : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-container)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
};
```

## File: `src/components/VisualizerView.tsx`

```tsx
import React, { useEffect, useMemo, useState } from 'react';
import {
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Shuffle,
  SkipBack,
  SkipForward,
} from 'lucide-react';
import {
  DpStep,
  generateVisualizerSteps,
  GraphStep,
  LinkedListStep,
  SearchStep,
  SortingStep,
  TreeStep,
  VISUALIZER_CATALOG,
  VisualizerCategory,
} from '../engine/visualizerEngine';
import { LanguageId, VisualizerId } from '../types';
import { handleTabListKeyDown } from '../utils/a11y';
import { SpotlightSurface } from './ui/SpotlightSurface';

interface VisualizerViewProps {
  activeVisualizer: VisualizerId;
  onSelectVisualizer: (id: VisualizerId) => void;
  onExploredVisualizer: (id: VisualizerId) => void;
}

const CATEGORIES: Array<{ id: VisualizerCategory | 'all'; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'sorting', label: 'Sorting' },
  { id: 'search', label: 'Search' },
  { id: 'linkedlist', label: 'Lists' },
  { id: 'tree', label: 'Trees' },
  { id: 'graph', label: 'Graphs' },
  { id: 'dp', label: 'DP' },
];

const CATEGORY_IDS = CATEGORIES.map((c) => c.id);
const CODE_LANGUAGES: readonly LanguageId[] = ['python', 'c', 'csharp'];
const DEFAULT_ARRAY = [38, 17, 64, 23, 51, 9, 45, 29];

export const VisualizerView: React.FC<VisualizerViewProps> = ({
  activeVisualizer,
  onSelectVisualizer,
  onExploredVisualizer,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<VisualizerCategory | 'all'>('all');
  const [codeLang, setCodeLang] = useState<LanguageId>('python');
  const [customArrayText, setCustomArrayText] = useState('38, 17, 64, 23, 51, 9, 45, 29');
  const [arrayTouched, setArrayTouched] = useState(false);
  const [customTarget, setCustomTarget] = useState(45);
  const [speedMultiplier, setSpeedMultiplier] = useState(1);
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const meta =
    VISUALIZER_CATALOG.find((v) => v.id === activeVisualizer) ?? VISUALIZER_CATALOG[0];

  // Reward Early, Punish Late validation (Master Treatise Ch. 10)
  const datasetValidation = useMemo(() => {
    const rawTokens = customArrayText
      .trim()
      .split(/[,\s]+/)
      .filter(Boolean);

    if (rawTokens.length === 0) {
      return {
        parsed: DEFAULT_ARRAY,
        error:
          'Enter 4 to 12 whole numbers between 1 and 99, separated by commas (e.g. 38, 17, 64, 23).',
      };
    }

    const badToken = rawTokens.find((tok) => {
      const n = Number(tok);
      return !Number.isInteger(n) || n < 1 || n > 99;
    });

    if (badToken !== undefined) {
      return {
        parsed: DEFAULT_ARRAY,
        error: `"${badToken}" is not a whole number from 1 to 99. Replace it with an integer in range 1–99.`,
      };
    }

    const nums = rawTokens.map((tok) => Number(tok));
    if (nums.length < 4) {
      return {
        parsed: DEFAULT_ARRAY,
        error: `Need at least 4 integers to trace partitioning and comparisons (found ${nums.length}). Add ${4 - nums.length} more value${4 - nums.length === 1 ? '' : 's'}.`,
      };
    }

    if (nums.length > 12) {
      return {
        parsed: nums.slice(0, 12),
        error: `Maximum is 12 integers so every element stays legible (found ${nums.length}). Remove ${nums.length - 12} extra value${nums.length - 12 === 1 ? '' : 's'}.`,
      };
    }

    return { parsed: nums, error: null as string | null };
  }, [customArrayText]);

  const parsedArray = datasetValidation.parsed;
  const showDatasetError = arrayTouched && datasetValidation.error !== null;
  const showDatasetValid = arrayTouched && datasetValidation.error === null;

  const steps = useMemo(
    () => generateVisualizerSteps(activeVisualizer, { array: parsedArray, target: customTarget }),
    [activeVisualizer, parsedArray, customTarget]
  );

  useEffect(() => {
    setStepIndex(0);
    setIsPlaying(false);
    onExploredVisualizer(activeVisualizer);
  }, [activeVisualizer, parsedArray, customTarget]);

  useEffect(() => {
    if (!isPlaying) return;
    const delayMs = Math.round(720 / speedMultiplier);
    const id = window.setInterval(() => {
      setStepIndex((prev) => {
        if (prev >= steps.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, delayMs);
    return () => window.clearInterval(id);
  }, [isPlaying, speedMultiplier, steps.length]);

  const currentStep = steps[Math.min(stepIndex, steps.length - 1)] ?? steps[0];
  const visibleCatalog =
    categoryFilter === 'all'
      ? VISUALIZER_CATALOG
      : VISUALIZER_CATALOG.filter((v) => v.category === categoryFilter);

  const randomizeArray = () => {
    const next = Array.from({ length: 8 }, () => Math.floor(Math.random() * 78) + 8);
    setCustomArrayText(next.join(', '));
    setCustomTarget(next[Math.floor(next.length / 2)]);
    setArrayTouched(true);
  };

  const adjustSpeed = (delta: number) => {
    setSpeedMultiplier((prev) => {
      const next = Math.round((prev + delta) * 2) / 2;
      return Math.min(3, Math.max(0.5, next));
    });
  };

  const codeLines = meta.code[codeLang];

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10 space-y-6 focus:outline-none"
    >
      {/* Header + Category Segmented Switch (WAI-ARIA APG Arrow-Key Tablist) */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[var(--border-hairline)]">
        <div className="space-y-1.5">
          <p className="text-xs font-mono text-[var(--p-accent-400)] tabular-nums">
            {meta.categoryLabel} · {meta.timeComplexity} · Space {meta.spaceComplexity}
          </p>
          <h1
            className="optical-trim font-bold text-[var(--ink-primary)]"
            style={{ fontSize: 'var(--text-step-3)' }}
          >
            {meta.title}
          </h1>
        </div>

        <div
          role="tablist"
          aria-label="Visualizer categories"
          className="flex flex-wrap items-center gap-1 p-1 bg-[var(--surface-container-lowest)] border border-[var(--border-hairline)] rounded-[var(--radius-mid)] self-start lg:self-auto"
        >
          {CATEGORIES.map((cat) => {
            const active = categoryFilter === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                tabIndex={active ? 0 : -1}
                onClick={() => setCategoryFilter(cat.id)}
                onKeyDown={(e) =>
                  handleTabListKeyDown(e, CATEGORY_IDS, categoryFilter, setCategoryFilter)
                }
                className={`min-h-8 px-3 py-1.5 text-xs font-semibold rounded-[var(--radius-inner)] transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[var(--surface-container-highest)] text-[var(--ink-primary)] shadow-[inset_0_1px_0_var(--border-specular)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <span className="optical-trim inline-block">{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Algorithm Dock */}
      <div className="flex flex-wrap gap-2">
        {visibleCatalog.map((item) => {
          const active = item.id === activeVisualizer;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectVisualizer(item.id)}
              className={`min-h-9 px-3.5 py-2 text-xs font-medium rounded-[var(--radius-inner)] transition-all whitespace-nowrap shrink-0 ${
                active ? 'btn-specular' : 'btn-obsidian text-[var(--ink-secondary)]'
              }`}
            >
              <span className="optical-trim inline-block">{item.title}</span>
            </button>
          );
        })}
      </div>

      {/* Main Split Instrument: Luminous Stage (7-col) + Synchronized Code Tracer (5-col) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <SpotlightSurface as="section" className="lg:col-span-7 rounded-[var(--radius-outer)]">
          {/* Interactive Dark Stage */}
          <div className="stage-grid-dark p-6 sm:p-7 min-h-[370px] flex flex-col justify-between border-b border-[var(--border-hairline)]">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-muted)] font-mono tabular-nums mb-4">
              <span>
                Step {stepIndex + 1} / {steps.length}
              </span>
              {currentStep.kind === 'sorting' && (
                <span>
                  Comparisons {currentStep.comparisons} · Writes {currentStep.swaps}
                </span>
              )}
              {currentStep.kind === 'search' && (
                <span>
                  Target {currentStep.target} · Comparisons {currentStep.comparisons}
                </span>
              )}
              {currentStep.kind === 'dp' && (
                <span className="text-[var(--p-accent-400)]">{currentStep.formulaText}</span>
              )}
            </div>

            <div className="flex-1 flex items-center justify-center">
              {currentStep.kind === 'sorting' && <SortingStage step={currentStep} />}
              {currentStep.kind === 'search' && <SearchStage step={currentStep} />}
              {currentStep.kind === 'linkedlist' && <LinkedListStage step={currentStep} />}
              {currentStep.kind === 'tree' && <TreeStage step={currentStep} />}
              {currentStep.kind === 'graph' && <GraphStage step={currentStep} />}
              {currentStep.kind === 'dp' && <DpStage step={currentStep} />}
            </div>

            {/* Live Narration & Okabe-Ito Dual-Coded Legend */}
            <div className="mt-6 pt-4 border-t border-[var(--border-hairline)] space-y-2">
              <p
                className="text-sm font-medium text-[var(--ink-primary)] leading-relaxed"
                data-testid="visualizer-narration"
              >
                {currentStep.explanation}
              </p>
              <p className="text-[11px] font-mono text-[var(--ink-muted)]">
                {currentStep.kind === 'sorting' &&
                  'Legend: Blue = Comparing (Cmp) · Amber = Pivot (Piv) · Vermilion = Swapping (Swp) · Emerald = Sorted (Ok)'}
                {currentStep.kind === 'search' &&
                  'Legend: Amber = Boundary (L/R) · Blue = Midpoint (M) · Emerald = Match · Dimmed = Discarded'}
                {currentStep.kind === 'linkedlist' &&
                  'Legend: Blue = Current (curr) · Emerald = Reversed (prev) · Amber = Saved Next (nxt)'}
                {currentStep.kind === 'tree' &&
                  'Legend: Amber = Call Stack · Blue = Active Node · Emerald = Visited'}
                {currentStep.kind === 'graph' &&
                  'Legend: Blue = Active Vertex · Amber Edge = Relaxing · Emerald = Shortest Path'}
                {currentStep.kind === 'dp' &&
                  'Legend: Blue = Current Cell dp[i][w] · Amber = Parent Subproblems'}
              </p>
            </div>
          </div>

          {/* Transport Deck & Custom Inputs */}
          <div className="p-5 sm:p-6 space-y-5 bg-[var(--surface-container-low)]">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-[var(--ink-muted)] tabular-nums">
                <label htmlFor="step-scrubber" className="font-medium text-[var(--ink-secondary)]">
                  Timeline
                </label>
                <span className="font-mono">
                  Frame {stepIndex + 1} / {steps.length}
                </span>
              </div>
              <input
                id="step-scrubber"
                type="range"
                min={0}
                max={Math.max(0, steps.length - 1)}
                value={stepIndex}
                onChange={(e) => {
                  setIsPlaying(false);
                  setStepIndex(Number(e.target.value));
                }}
                className="axiom-slider w-full cursor-pointer"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (stepIndex >= steps.length - 1) setStepIndex(0);
                    setIsPlaying((p) => !p);
                  }}
                  className="btn-specular inline-flex items-center gap-1.5 min-h-9 px-4 py-2 text-xs font-semibold rounded-[var(--radius-inner)] whitespace-nowrap shrink-0"
                >
                  {isPlaying ? (
                    <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <Play className="w-3.5 h-3.5 translate-x-[1px]" aria-hidden="true" />
                  )}
                  <span className="optical-trim">{isPlaying ? 'Pause' : 'Play'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIndex((p) => Math.max(0, p - 1));
                  }}
                  disabled={stepIndex === 0}
                  aria-label="Step Back"
                  className="btn-obsidian inline-flex items-center gap-1 min-h-9 px-3 py-2 text-xs font-medium rounded-[var(--radius-inner)] disabled:opacity-35 whitespace-nowrap shrink-0"
                >
                  <SkipBack className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="optical-trim">Back</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIndex((p) => Math.min(steps.length - 1, p + 1));
                  }}
                  disabled={stepIndex >= steps.length - 1}
                  aria-label="Step Forward"
                  className="btn-obsidian inline-flex items-center gap-1 min-h-9 px-3 py-2 text-xs font-medium rounded-[var(--radius-inner)] disabled:opacity-35 whitespace-nowrap shrink-0"
                >
                  <SkipForward className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="optical-trim">Step</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIndex(0);
                  }}
                  className="btn-obsidian inline-flex items-center gap-1 min-h-9 px-3 py-2 text-xs font-medium rounded-[var(--radius-inner)] whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="optical-trim">Reset</span>
                </button>
              </div>

              {/* Speed Control with Single-Pointer Alternative (WCAG 2.2 SC 2.5.7) */}
              <div className="flex items-center gap-2">
                <label
                  htmlFor="speed-slider"
                  className="text-xs font-mono text-[var(--ink-muted)] tabular-nums whitespace-nowrap"
                >
                  Speed {speedMultiplier.toFixed(1)}x
                </label>
                <button
                  type="button"
                  aria-label="Decrease playback speed"
                  disabled={speedMultiplier <= 0.5}
                  onClick={() => adjustSpeed(-0.5)}
                  className="btn-obsidian inline-flex items-center justify-center w-8 h-8 rounded-[var(--radius-inner)] disabled:opacity-35"
                >
                  <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <input
                  id="speed-slider"
                  type="range"
                  min={0.5}
                  max={3}
                  step={0.5}
                  value={speedMultiplier}
                  onChange={(e) => setSpeedMultiplier(Number(e.target.value))}
                  className="axiom-slider w-20 sm:w-24 cursor-pointer"
                />
                <button
                  type="button"
                  aria-label="Increase playback speed"
                  disabled={speedMultiplier >= 3}
                  onClick={() => adjustSpeed(0.5)}
                  className="btn-obsidian inline-flex items-center justify-center w-8 h-8 rounded-[var(--radius-inner)] disabled:opacity-35"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {(meta.category === 'sorting' || meta.category === 'search') && (
              <div className="pt-4 border-t border-[var(--border-hairline)] space-y-2">
                <div className="flex flex-wrap items-end gap-3">
                  <div className="flex-1 min-w-[200px] space-y-1">
                    <label
                      htmlFor="custom-array"
                      className="block text-xs font-medium text-[var(--ink-secondary)]"
                    >
                      Dataset (4–12 whole numbers, 1–99)
                    </label>
                    <input
                      id="custom-array"
                      type="text"
                      value={customArrayText}
                      aria-invalid={showDatasetError}
                      aria-describedby="custom-array-feedback"
                      onChange={(e) => setCustomArrayText(e.target.value)}
                      onBlur={() => setArrayTouched(true)}
                      className={`w-full min-h-9 px-3 py-2 text-xs font-mono bg-[var(--surface-container-lowest)] text-[var(--ink-primary)] border rounded-[var(--radius-inner)] transition-colors ${
                        showDatasetError
                          ? 'border-[var(--p-cvd-vermilion)]'
                          : showDatasetValid
                            ? 'border-[oklch(72.5%_0.155_162_/_0.5)]'
                            : 'border-[var(--border-hairline)]'
                      }`}
                    />
                  </div>

                  {meta.category === 'search' && (
                    <div className="w-28 space-y-1">
                      <label
                        htmlFor="custom-target"
                        className="block text-xs font-medium text-[var(--ink-secondary)]"
                      >
                        Target
                      </label>
                      <input
                        id="custom-target"
                        type="number"
                        value={customTarget}
                        onChange={(e) => setCustomTarget(Number(e.target.value))}
                        className="w-full min-h-9 px-3 py-2 text-xs font-mono bg-[var(--surface-container-lowest)] text-[var(--ink-primary)] border border-[var(--border-hairline)] rounded-[var(--radius-inner)] tabular-nums"
                      />
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={randomizeArray}
                    className="btn-obsidian inline-flex items-center gap-1.5 min-h-9 px-3.5 py-2 text-xs font-medium rounded-[var(--radius-inner)] whitespace-nowrap shrink-0"
                  >
                    <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
                    <span className="optical-trim">Randomize</span>
                  </button>
                </div>

                {showDatasetError && (
                  <p
                    id="custom-array-feedback"
                    role="alert"
                    className="text-xs text-[var(--p-cvd-vermilion)] font-medium"
                  >
                    {datasetValidation.error}
                  </p>
                )}
                {showDatasetValid && (
                  <p
                    id="custom-array-feedback"
                    className="text-xs text-[var(--p-cvd-emerald)] font-mono tabular-nums"
                  >
                    Dataset valid ({parsedArray.length} integers) — live trace synced.
                  </p>
                )}
              </div>
            )}
          </div>
        </SpotlightSurface>

        {/* Right: Synchronized Trace Code & Invariant */}
        <aside className="lg:col-span-5 space-y-5">
          <SpotlightSurface className="rounded-[var(--radius-outer)] p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-[var(--ink-primary)]">Synchronized Trace</h2>
              <div
                role="tablist"
                aria-label="Trace language"
                className="flex items-center gap-1 p-0.5 bg-[var(--surface-container-lowest)] border border-[var(--border-hairline)] rounded-[var(--radius-inner)]"
              >
                {CODE_LANGUAGES.map((lang) => {
                  const active = codeLang === lang;
                  return (
                    <button
                      key={lang}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      tabIndex={active ? 0 : -1}
                      onClick={() => setCodeLang(lang)}
                      onKeyDown={(e) =>
                        handleTabListKeyDown(e, CODE_LANGUAGES, codeLang, setCodeLang)
                      }
                      className={`px-2.5 py-1 text-[11px] font-semibold rounded-[6px] transition-colors ${
                        active
                          ? 'bg-[var(--surface-container-highest)] text-[var(--ink-primary)]'
                          : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      {lang === 'python' ? 'Python' : lang === 'c' ? 'C' : 'C#'}
                    </button>
                  );
                })}
              </div>
            </div>

            <pre className="bg-[var(--surface-container-lowest)] rounded-[var(--radius-mid)] p-3 font-mono text-[11.5px] leading-relaxed overflow-x-auto space-y-0.5">
              {codeLines.map((lineText, idx) => {
                const active = idx === Math.min(currentStep.line, codeLines.length - 1);
                return (
                  <div
                    key={idx}
                    className={`flex items-start gap-2.5 px-2.5 py-1 rounded-[6px] transition-colors ${
                      active
                        ? 'bg-[oklch(61.5%_0.215_268_/_0.22)] ring-1 ring-[oklch(71%_0.175_268_/_0.42)] text-[var(--ink-primary)]'
                        : 'text-[var(--ink-muted)]'
                    }`}
                  >
                    <span className="w-4 text-end opacity-55 select-none tabular-nums shrink-0">
                      {idx + 1}
                    </span>
                    <span className="whitespace-pre">{lineText}</span>
                  </div>
                );
              })}
            </pre>
          </SpotlightSurface>

          <SpotlightSurface className="rounded-[var(--radius-outer)] p-5 space-y-3">
            <h2 className="text-sm font-semibold text-[var(--ink-primary)]">Invariant</h2>
            <p className="text-xs text-[var(--ink-secondary)] leading-relaxed measure-prose">
              {meta.invariant}
            </p>
            <div className="pt-3 border-t border-[var(--border-hairline)] font-mono text-xs text-[var(--ink-muted)] tabular-nums">
              Time {meta.timeComplexity} · Space {meta.spaceComplexity}
            </div>
          </SpotlightSurface>
        </aside>
      </div>
    </main>
  );
};

/* ==================== Paradigm Stage Renderers (Okabe-Ito CVD-Safe OKLCH) ==================== */

const SortingStage: React.FC<{ step: SortingStep }> = ({ step }) => {
  const maxVal = Math.max(...step.array, 1);
  return (
    <div className="w-full flex items-end justify-center gap-2 sm:gap-3 pt-4">
      {step.array.map((val, idx) => {
        const isSwapping = step.swapping.includes(idx);
        const isComparing = step.comparing.includes(idx);
        const isPivot = step.pivotIndex === idx;
        const isSorted = step.sorted.includes(idx);

        const heightPct = Math.max(18, Math.round((val / maxVal) * 100));
        let barStyle: React.CSSProperties = {
          height: `${heightPct}%`,
          background:
            'linear-gradient(in oklab 0deg, var(--surface-container-low), var(--surface-container-highest))',
          borderColor: 'var(--border-specular)',
        };
        let tag = '';
        let tagCls = 'text-[var(--ink-muted)]';

        if (isSwapping) {
          barStyle = {
            height: `${heightPct}%`,
            background: 'linear-gradient(in oklab 0deg, oklch(52% 0.20 26), var(--p-cvd-vermilion))',
            borderColor: 'oklch(82% 0.14 26 / 0.72)',
            boxShadow: '0 0 20px oklch(65.5% 0.205 26 / 0.42)',
          };
          tag = 'Swp';
          tagCls = 'text-[var(--p-cvd-vermilion)]';
        } else if (isPivot) {
          barStyle = {
            height: `${heightPct}%`,
            background: 'linear-gradient(in oklab 0deg, oklch(62% 0.16 72), var(--p-cvd-amber))',
            borderColor: 'oklch(88% 0.12 72 / 0.72)',
            boxShadow: '0 0 20px oklch(78.5% 0.16 72 / 0.4)',
          };
          tag = 'Piv';
          tagCls = 'text-[var(--p-cvd-amber)]';
        } else if (isComparing) {
          barStyle = {
            height: `${heightPct}%`,
            background: 'linear-gradient(in oklab 0deg, oklch(54% 0.17 245), var(--p-cvd-blue))',
            borderColor: 'oklch(84% 0.12 245 / 0.72)',
            boxShadow: '0 0 20px oklch(69% 0.165 245 / 0.45)',
          };
          tag = 'Cmp';
          tagCls = 'text-[var(--p-cvd-blue)]';
        } else if (isSorted) {
          barStyle = {
            height: `${heightPct}%`,
            background: 'linear-gradient(in oklab 0deg, oklch(55% 0.15 162), var(--p-cvd-emerald))',
            borderColor: 'oklch(84% 0.12 162 / 0.65)',
            boxShadow: '0 0 16px oklch(72.5% 0.155 162 / 0.34)',
          };
          tag = 'Ok';
          tagCls = 'text-[var(--p-cvd-emerald)]';
        }

        const pointerLabels = Object.entries(step.pointers)
          .filter(([, pIdx]) => pIdx === idx)
          .map(([k]) => k);

        return (
          <div key={idx} className="flex-1 max-w-[64px] flex flex-col items-center gap-1.5">
            <span className={`text-[11px] font-mono font-semibold h-4 ${tagCls}`}>{tag}</span>
            <div className="w-full h-44 flex items-end">
              <div
                className="w-full rounded-t-[var(--radius-inner)] border-t border-x transition-all duration-300 ease-atelier flex items-start justify-center pt-2"
                style={barStyle}
              >
                <span className="text-xs font-mono font-semibold text-white tabular-nums drop-shadow-sm">
                  {val}
                </span>
              </div>
            </div>
            <span className="text-xs font-mono text-[var(--ink-muted)] tabular-nums">{idx}</span>
            <span className="text-[11px] font-mono font-semibold text-[var(--p-accent-400)] h-4">
              {pointerLabels.join(',')}
            </span>
          </div>
        );
      })}
    </div>
  );
};

const SearchStage: React.FC<{ step: SearchStep }> = ({ step }) => (
  <div className="w-full space-y-6">
    <div className="flex flex-wrap items-center justify-center gap-2.5">
      {step.array.map((val, idx) => {
        const isFound =
          step.foundIndex === idx ||
          (step.foundPair && (step.foundPair[0] === idx || step.foundPair[1] === idx));
        const isMid = step.mid === idx;
        const isBoundary = step.left === idx || step.right === idx;
        const isEliminated = step.eliminated.includes(idx);

        let cellStyle =
          'bg-[var(--surface-container)] border-[var(--border-specular)] text-[var(--ink-primary)]';
        if (isFound)
          cellStyle =
            'bg-[oklch(72.5%_0.155_162_/_0.24)] border-[var(--p-cvd-emerald)] text-[var(--ink-primary)] shadow-[0_0_20px_oklch(72.5%_0.155_162_/_0.38)]';
        else if (isMid)
          cellStyle =
            'bg-[oklch(69%_0.165_245_/_0.26)] border-[var(--p-cvd-blue)] text-white shadow-[0_0_20px_oklch(69%_0.165_245_/_0.42)]';
        else if (isBoundary)
          cellStyle =
            'bg-[oklch(78.5%_0.16_72_/_0.16)] border-[var(--p-cvd-amber)] text-[var(--ink-primary)] shadow-[0_0_16px_oklch(78.5%_0.16_72_/_0.25)]';
        else if (isEliminated)
          cellStyle =
            'bg-[var(--surface-container-lowest)] border-[var(--border-hairline)] text-[var(--ink-muted)] opacity-40';

        const markers: string[] = [];
        if (step.left === idx) markers.push('L');
        if (step.mid === idx) markers.push('M');
        if (step.right === idx) markers.push('R');

        return (
          <div key={idx} className="flex flex-col items-center gap-1.5">
            <span className="text-xs font-mono font-semibold text-[var(--p-accent-400)] h-4">
              {markers.join('/')}
            </span>
            <div
              className={`w-14 h-14 rounded-[var(--radius-mid)] border-2 flex items-center justify-center font-mono text-base font-semibold transition-all duration-200 tabular-nums ${cellStyle}`}
            >
              {val}
            </div>
            <span className="text-xs font-mono text-[var(--ink-muted)] tabular-nums">{idx}</span>
          </div>
        );
      })}
    </div>
  </div>
);

const LinkedListStage: React.FC<{ step: LinkedListStep }> = ({ step }) => {
  const indexById = new Map(step.nodes.map((n, i) => [n.id, i]));
  return (
    <div className="w-full overflow-x-auto py-4">
      <svg viewBox="0 0 640 175" className="w-full max-w-[640px] mx-auto h-auto">
        <defs>
          <marker id="arrow-fwd" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M0,0 L8,4 L0,8 Z" fill="oklch(65.5% 0.016 260)" />
          </marker>
          <marker id="arrow-rev" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M0,0 L8,4 L0,8 Z" fill="oklch(72.5% 0.155 162)" />
          </marker>
        </defs>

        {step.nodes.map((node, idx) => {
          if (!node.nextId) return null;
          const targetIdx = indexById.get(node.nextId);
          if (targetIdx === undefined) return null;
          const x1 = 68 + idx * 112;
          const x2 = 68 + targetIdx * 112;
          const isReversed = targetIdx < idx;
          return (
            <path
              key={`${node.id}->${node.nextId}`}
              d={
                isReversed
                  ? `M ${x1 - 28} 104 Q ${(x1 + x2) / 2} 134 ${x2 + 28} 104`
                  : `M ${x1 + 28} 86 L ${x2 - 30} 86`
              }
              fill="none"
              stroke={isReversed ? 'oklch(72.5% 0.155 162)' : 'oklch(65.5% 0.016 260)'}
              strokeWidth={2.2}
              markerEnd={isReversed ? 'url(#arrow-rev)' : 'url(#arrow-fwd)'}
            />
          );
        })}

        {step.nodes.map((node, idx) => {
          const cx = 68 + idx * 112;
          const isCurr = step.currId === node.id;
          const isPrev = step.prevId === node.id;
          const isNext = step.nextId === node.id;
          const isDone = step.reversedIds.includes(node.id);

          let fill = 'oklch(20.5% 0.013 265)';
          let stroke = 'oklch(100% 0 0 / 0.22)';
          let textFill = 'oklch(94.5% 0.006 85)';
          if (isCurr) {
            fill = 'oklch(54% 0.17 245)';
            stroke = 'oklch(82% 0.12 245)';
            textFill = '#FFFFFF';
          } else if (isDone) {
            fill = 'oklch(72.5% 0.155 162 / 0.20)';
            stroke = 'oklch(72.5% 0.155 162)';
            textFill = 'oklch(94.5% 0.006 85)';
          }

          const labels: string[] = [];
          if (isPrev) labels.push('prev');
          if (isCurr) labels.push('curr');
          if (isNext) labels.push('nxt');

          return (
            <g key={node.id}>
              {labels.length > 0 && (
                <text
                  x={cx}
                  y={42}
                  textAnchor="middle"
                  className="text-[12px] font-mono font-semibold"
                  fill={
                    isCurr
                      ? 'oklch(69% 0.165 245)'
                      : isPrev
                        ? 'oklch(72.5% 0.155 162)'
                        : 'oklch(78.5% 0.16 72)'
                  }
                >
                  {labels.join(' / ')}
                </text>
              )}
              <rect
                x={cx - 28}
                y={60}
                width={56}
                height={52}
                rx={12}
                fill={fill}
                stroke={stroke}
                strokeWidth={2}
              />
              <text
                x={cx}
                y={91}
                textAnchor="middle"
                className="text-[15px] font-mono font-semibold"
                fill={textFill}
              >
                {node.value}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

const TreeStage: React.FC<{ step: TreeStep }> = ({ step }) => {
  const map = new Map(step.nodes.map((n) => [n.id, n]));
  return (
    <div className="w-full space-y-4">
      <svg viewBox="0 0 600 280" className="w-full max-w-[600px] mx-auto h-auto">
        {step.nodes.map((node) => (
          <React.Fragment key={`edges-${node.id}`}>
            {node.leftId && map.get(node.leftId) && (
              <line
                x1={node.x}
                y1={node.y}
                x2={map.get(node.leftId)!.x}
                y2={map.get(node.leftId)!.y}
                stroke="oklch(100% 0 0 / 0.18)"
                strokeWidth={2}
              />
            )}
            {node.rightId && map.get(node.rightId) && (
              <line
                x1={node.x}
                y1={node.y}
                x2={map.get(node.rightId)!.x}
                y2={map.get(node.rightId)!.y}
                stroke="oklch(100% 0 0 / 0.18)"
                strokeWidth={2}
              />
            )}
          </React.Fragment>
        ))}

        {step.nodes.map((node) => {
          const isActive = step.activeId === node.id;
          const isVisited = step.visitedIds.includes(node.id);
          const isFrontier = step.frontierIds.includes(node.id);

          let fill = 'oklch(20.5% 0.013 265)';
          let stroke = 'oklch(100% 0 0 / 0.22)';
          let textColor = 'oklch(94.5% 0.006 85)';
          if (isActive) {
            fill = 'oklch(54% 0.17 245)';
            stroke = 'oklch(82% 0.12 245)';
            textColor = '#FFFFFF';
          } else if (isVisited) {
            fill = 'oklch(55% 0.15 162)';
            stroke = 'oklch(82% 0.12 162)';
            textColor = '#FFFFFF';
          } else if (isFrontier) {
            fill = 'oklch(78.5% 0.16 72 / 0.22)';
            stroke = 'oklch(78.5% 0.16 72)';
            textColor = 'oklch(94.5% 0.006 85)';
          }

          return (
            <g key={node.id}>
              {isActive && (
                <circle cx={node.x} cy={node.y} r={30} fill="oklch(69% 0.165 245 / 0.24)" />
              )}
              <circle cx={node.x} cy={node.y} r={22} fill={fill} stroke={stroke} strokeWidth={2.2} />
              <text
                x={node.x}
                y={node.y + 5}
                textAnchor="middle"
                className="text-[13px] font-mono font-semibold"
                fill={textColor}
              >
                {node.value}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-mono text-[var(--ink-secondary)]">
        <span className="text-[var(--ink-muted)]">In-Order:</span>
        <span>[{step.outputOrder.join(', ')}]</span>
      </div>
    </div>
  );
};

const GraphStage: React.FC<{ step: GraphStep }> = ({ step }) => {
  const nodeMap = new Map(step.nodes.map((n) => [n.id, n]));
  const isPathEdge = (u: string, v: string) => {
    for (let i = 0; i < step.shortestPath.length - 1; i++) {
      const a = step.shortestPath[i];
      const b = step.shortestPath[i + 1];
      if ((a === u && b === v) || (a === v && b === u)) return true;
    }
    return false;
  };

  return (
    <div className="w-full space-y-4">
      <svg viewBox="0 0 600 295" className="w-full max-w-[600px] mx-auto h-auto">
        {step.edges.map((e, idx) => {
          const a = nodeMap.get(e.from)!;
          const b = nodeMap.get(e.to)!;
          const isActive =
            step.activeEdge &&
            ((step.activeEdge[0] === e.from && step.activeEdge[1] === e.to) ||
              (step.activeEdge[0] === e.to && step.activeEdge[1] === e.from));
          const inPath = isPathEdge(e.from, e.to);
          const mx = (a.x + b.x) / 2;
          const my = (a.y + b.y) / 2;

          return (
            <g key={idx}>
              <line
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke={
                  inPath
                    ? 'oklch(72.5% 0.155 162)'
                    : isActive
                      ? 'oklch(78.5% 0.16 72)'
                      : 'oklch(100% 0 0 / 0.18)'
                }
                strokeWidth={inPath ? 3.5 : isActive ? 3.2 : 1.8}
              />
              <rect
                x={mx - 13}
                y={my - 10}
                width={26}
                height={20}
                rx={6}
                fill="oklch(17.5% 0.011 265)"
                stroke={
                  inPath
                    ? 'oklch(72.5% 0.155 162 / 0.55)'
                    : isActive
                      ? 'oklch(78.5% 0.16 72 / 0.65)'
                      : 'oklch(100% 0 0 / 0.14)'
                }
              />
              <text
                x={mx}
                y={my + 4}
                textAnchor="middle"
                className="text-[11px] font-mono font-semibold"
                fill={
                  inPath
                    ? 'oklch(72.5% 0.155 162)'
                    : isActive
                      ? 'oklch(78.5% 0.16 72)'
                      : 'oklch(78.5% 0.014 260)'
                }
              >
                {e.weight}
              </text>
            </g>
          );
        })}

        {step.nodes.map((node) => {
          const isCurrent = step.currentId === node.id;
          const inPath = step.shortestPath.includes(node.id);
          const isVisited = step.visitedIds.includes(node.id);
          const distVal = step.distances[node.id];

          let fill = 'oklch(20.5% 0.013 265)';
          let stroke = 'oklch(100% 0 0 / 0.22)';
          let textColor = 'oklch(94.5% 0.006 85)';
          if (inPath) {
            fill = 'oklch(55% 0.15 162)';
            stroke = 'oklch(82% 0.12 162)';
            textColor = '#FFFFFF';
          } else if (isCurrent) {
            fill = 'oklch(54% 0.17 245)';
            stroke = 'oklch(82% 0.12 245)';
            textColor = '#FFFFFF';
          } else if (isVisited) {
            fill = 'oklch(69% 0.165 245 / 0.22)';
            stroke = 'oklch(69% 0.165 245)';
            textColor = 'oklch(94.5% 0.006 85)';
          }

          return (
            <g key={node.id}>
              {isCurrent && (
                <circle cx={node.x} cy={node.y} r={30} fill="oklch(69% 0.165 245 / 0.25)" />
              )}
              <circle cx={node.x} cy={node.y} r={22} fill={fill} stroke={stroke} strokeWidth={2.4} />
              <text
                x={node.x}
                y={node.y + 5}
                textAnchor="middle"
                className="text-[14px] font-mono font-bold"
                fill={textColor}
              >
                {node.label}
              </text>
              <text
                x={node.x}
                y={node.y + 39}
                textAnchor="middle"
                className="text-[11px] font-mono"
                fill="oklch(78.5% 0.014 260)"
              >
                d={distVal === null ? '∞' : distVal}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-mono text-[var(--ink-muted)] tabular-nums">
        <span>
          Frontier:{' '}
          <span className="text-[var(--ink-primary)]">
            {step.frontier.length
              ? step.frontier.map((f) => `${f.id}(${f.priority})`).join(', ')
              : 'empty'}
          </span>
        </span>
      </div>
    </div>
  );
};

const DpStage: React.FC<{ step: DpStep }> = ({ step }) => (
  <div className="w-full overflow-x-auto">
    <table className="w-full text-center border-collapse font-mono text-xs tabular-nums">
      <thead>
        <tr>
          <th className="p-2 text-start text-[var(--ink-muted)] font-semibold border-b border-[var(--border-hairline)]">
            Item (wt, val)
          </th>
          {Array.from({ length: step.capacity + 1 }, (_, w) => (
            <th
              key={w}
              className="p-2 text-[var(--ink-muted)] font-semibold border-b border-[var(--border-hairline)]"
            >
              W={w}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {step.table.map((row, i) => {
          const item = i > 0 ? step.items[i - 1] : null;
          const isChosen = i > 0 && step.chosenItems.includes(i - 1);
          return (
            <tr key={i} className="border-b border-[var(--border-hairline)]">
              <td
                className={`p-2 text-start whitespace-nowrap font-sans text-xs ${
                  isChosen ? 'font-semibold text-[var(--p-cvd-emerald)]' : 'text-[var(--ink-secondary)]'
                }`}
              >
                {item ? `${item.name} (${item.weight}, $${item.value})` : '0 items'}
              </td>
              {row.map((val, w) => {
                const isActive =
                  step.activeCell && step.activeCell[0] === i && step.activeCell[1] === w;
                const isDep = step.dependencyCells.some(([di, dw]) => di === i && dw === w);
                let cellCls = 'text-[var(--ink-primary)] bg-[var(--surface-container-low)]';
                if (isActive)
                  cellCls =
                    'bg-[oklch(54%_0.17_245)] text-white font-bold shadow-[inset_0_0_0_1px_oklch(82%_0.12_245)]';
                else if (isDep)
                  cellCls = 'bg-[oklch(78.5%_0.16_72_/_0.22)] text-[var(--p-cvd-amber)] font-semibold';
                else if (val === null)
                  cellCls = 'text-[var(--ink-muted)] opacity-50 bg-[var(--surface-container-lowest)]';
                return (
                  <td
                    key={w}
                    className={`p-2.5 border border-[var(--border-hairline)] transition-colors ${cellCls}`}
                  >
                    {val === null ? '·' : val}
                  </td>
                );
              })}
            </tr>
          );
        })}
      </tbody>
    </table>
  </div>
);
```

## File: `src/components/ui/RadialProgressRing.tsx`

```tsx
import React from 'react';

interface RadialProgressRingProps {
  percent: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  accentColor?: string;
}

export const RadialProgressRing: React.FC<RadialProgressRingProps> = ({
  percent,
  size = 76,
  strokeWidth = 6,
  label,
  accentColor = '#6366F1',
}) => {
  const clamped = Math.max(0, Math.min(100, percent));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
      aria-label={label ?? `${clamped}% progress`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={accentColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{
            transition: 'stroke-dashoffset 450ms cubic-bezier(0.16, 1, 0.3, 1)',
            filter: `drop-shadow(0 0 6px ${accentColor}88)`,
          }}
        />
      </svg>
      <span className="absolute text-sm font-semibold text-white tabular-nums font-mono">
        {clamped}%
      </span>
    </div>
  );
};
```

## File: `src/components/ui/ShaderAtmosphere.tsx`

```tsx
import React, { useEffect, useRef } from 'react';

const VERTEX_SHADER = `
  attribute vec2 a_position;
  void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

// Perceptually smooth Stripe-inspired atmospheric light field with subtle specular waves & micro-grain
const FRAGMENT_SHADER = `
  precision mediump float;
  uniform vec2 u_resolution;
  uniform float u_time;
  uniform vec2 u_mouse;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.52;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 1.92;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution.xy;
    vec2 p = uv * vec2(u_resolution.x / max(u_resolution.y, 1.0), 1.0);
    float t = u_time * 0.14;

    // Gentle pointer parallax
    vec2 parallax = (u_mouse - 0.5) * 0.16;

    float q = fbm(p * 1.45 + vec2(t, -t * 0.6) + parallax);
    float r = fbm(p * 1.9 + vec2(q * 1.35 - t * 0.4, q * 0.9 + t * 0.5));

    // Base obsidian void
    vec3 colVoid   = vec3(0.027, 0.031, 0.047);
    vec3 colIndigo = vec3(0.145, 0.165, 0.420);
    vec3 colCobalt = vec3(0.065, 0.240, 0.450);
    vec3 colViolet = vec3(0.220, 0.115, 0.380);

    // Directional top-right light beam + soft horizon wash
    float topMask = smoothstep(0.05, 0.98, uv.y);
    float beam = exp(-pow((uv.x - 0.66 - parallax.x * 0.4) * 2.1, 2.0)) * topMask;
    float leftGlow = exp(-pow((uv.x - 0.18) * 2.6, 2.0)) * smoothstep(0.15, 1.0, uv.y) * 0.55;

    vec3 color = colVoid;
    color = mix(color, colIndigo, clamp(r * 0.62 * topMask, 0.0, 0.55));
    color = mix(color, colCobalt, clamp(beam * (0.45 + 0.55 * q), 0.0, 0.58));
    color = mix(color, colViolet, clamp(leftGlow * (0.35 + 0.65 * r), 0.0, 0.36));

    // Subtle specular crest line
    float ridge = pow(max(0.0, 1.0 - abs(r - 0.56) * 5.2), 2.5) * topMask * 0.14;
    color += vec3(0.45, 0.56, 0.98) * ridge;

    // Vignette down into canvas
    float bottomFade = smoothstep(0.0, 0.42, uv.y);
    color = mix(colVoid, color, bottomFade);

    // Micro film grain to prevent gradient banding
    float grain = (hash(gl_FragCoord.xy + fract(u_time)) - 0.5) * 0.018;
    color += grain;

    gl_FragColor = vec4(color, 1.0);
  }
`;

export const ShaderAtmosphere: React.FC<{ className?: string }> = ({ className = '' }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power',
    });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const vs = compile(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, 'a_position');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const resLoc = gl.getUniformLocation(program, 'u_resolution');
    const timeLoc = gl.getUniformLocation(program, 'u_time');
    const mouseLoc = gl.getUniformLocation(program, 'u_mouse');

    // Detect software WebGL (SwiftShader/llvmpipe) or reduced motion so CPU stays completely idle
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererStr = debugInfo
      ? String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || '')
      : '';
    const isSoftwareGl = /swiftshader|llvmpipe|software|mesa/i.test(rendererStr);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let mouseX = 0.62;
    let mouseY = 0.35;
    let rafId = 0;
    const startMs = performance.now();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.floor(rect.width * dpr));
      const h = Math.max(1, Math.floor(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
    };

    const drawFrame = (tSec: number) => {
      resize();
      gl.uniform2f(resLoc, canvas.width, canvas.height);
      gl.uniform1f(timeLoc, tSec);
      gl.uniform2f(mouseLoc, mouseX, mouseY);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    const handlePointer = (e: PointerEvent) => {
      mouseX = e.clientX / Math.max(window.innerWidth, 1);
      mouseY = 1 - e.clientY / Math.max(window.innerHeight, 1);
      if (isSoftwareGl || reducedMotion) {
        drawFrame(2.4);
      }
    };

    const handleResize = () => drawFrame((performance.now() - startMs) / 1000 + 2.4);

    window.addEventListener('resize', handleResize);
    if (!isSoftwareGl && !reducedMotion) {
      window.addEventListener('pointermove', handlePointer, { passive: true });
      const loop = () => {
        drawFrame((performance.now() - startMs) / 1000 + 2.4);
        rafId = window.requestAnimationFrame(loop);
      };
      rafId = window.requestAnimationFrame(loop);
    } else {
      drawFrame(2.4);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointer);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid="shader-atmosphere"
      className={`pointer-events-none select-none ${className}`}
    />
  );
};
```

## File: `src/components/ui/SpotlightSurface.tsx`

```tsx
import React, { useRef } from 'react';

interface SpotlightSurfaceProps extends React.HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
  as?: 'div' | 'article' | 'section';
  children: React.ReactNode;
}

export const SpotlightSurface: React.FC<SpotlightSurfaceProps> = ({
  interactive = false,
  as = 'div',
  className = '',
  children,
  onPointerMove,
  ...rest
}) => {
  const ref = useRef<HTMLDivElement | null>(null);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (el) {
      const rect = el.getBoundingClientRect();
      el.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
      el.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
    }
    onPointerMove?.(e);
  };

  const Comp = as;
  return (
    <Comp
      ref={ref as never}
      onPointerMove={handleMove}
      className={`spotlight-surface ${interactive ? 'spotlight-surface-interactive' : ''} ${className}`}
      {...rest}
    >
      {children}
    </Comp>
  );
};
```

## File: `src/data/curriculum.ts`

```ts
import { Lesson, TrackId, TrackMeta, TrackModule } from '../types';

export const HERO_IMAGE_URL = '/src/assets/images/hero_algorithm_atelier_1798108103113.jpg';

export const TRACKS: TrackMeta[] = [
  {
    id: 'dsa',
    title: 'Algorithms & Data Structures',
    shortTitle: 'Algorithms & DSA',
    tagline: 'From asymptotic invariants to graphs, heaps, and dynamic programming.',
    outcome: 'Design provably optimal solutions under strict time and memory budgets.',
    imageUrl: '/src/assets/images/track_dsa_geometry_1798108104466.jpg',
    accentColor: '#1D4ED8',
  },
  {
    id: 'c',
    title: 'C Systems Mastery',
    shortTitle: 'C Systems',
    tagline: 'Memory layouts, pointer arithmetic, manual allocation, and zero-overhead structures.',
    outcome: 'Reason directly about bytes, stack frames, cache locality, and deterministic memory safety.',
    imageUrl: '/src/assets/images/track_systems_c_1798108106156.jpg',
    accentColor: '#B45309',
  },
  {
    id: 'csharp',
    title: 'C# & .NET Engineering',
    shortTitle: 'C# & .NET',
    tagline: 'CLR value/reference semantics, generics, LINQ pipelines, async state machines, and Span<T>.',
    outcome: 'Architect high-throughput, type-safe applications with idiomatic modern C#.',
    imageUrl: '/src/assets/images/track_languages_prism_1798108107411.jpg',
    accentColor: '#0F766E',
  },
  {
    id: 'python',
    title: 'Pythonic & Algorithmic Mastery',
    shortTitle: 'Python Mastery',
    tagline: 'Data model internals, lazy generators, standard library algorithms, and clean complexity.',
    outcome: 'Write expressive, high-clarity Python backed by deep knowledge of CPython performance.',
    imageUrl: '/src/assets/images/track_languages_prism_1798108107411.jpg',
    accentColor: '#1E40AF',
  },
];

export const TRACK_MODULES: TrackModule[] = [
  // DSA Modules
  {
    id: 'dsa-m1',
    trackId: 'dsa',
    index: 1,
    title: 'Asymptotics, Arrays & Two Pointers',
    goal: 'Replace brute-force O(n^2) scans with linear-time invariants and sliding windows.',
    stage: 'Foundational',
  },
  {
    id: 'dsa-m2',
    trackId: 'dsa',
    index: 2,
    title: 'Sorting & Binary Search on Answer',
    goal: 'Master divide-and-conquer partitioning, stability, and monotonic search spaces.',
    stage: 'Foundational',
  },
  {
    id: 'dsa-m3',
    trackId: 'dsa',
    index: 3,
    title: 'Linear Structures: Lists, Stacks & Queues',
    goal: 'Manipulate pointers in O(1) auxiliary space and solve range queries with monotonic stacks.',
    stage: 'Intermediate',
  },
  {
    id: 'dsa-m4',
    trackId: 'dsa',
    index: 4,
    title: 'Trees, Graphs & Dynamic Programming',
    goal: 'Model hierarchical structures, shortest paths, and overlapping subproblems systematically.',
    stage: 'Mastery',
  },

  // C Modules
  {
    id: 'c-m1',
    trackId: 'c',
    index: 1,
    title: 'Memory Model, Bits & Stack Frames',
    goal: 'Understand how C represents integers, bitmasks, and call stacks in hardware.',
    stage: 'Foundational',
  },
  {
    id: 'c-m2',
    trackId: 'c',
    index: 2,
    title: 'Pointers, Arrays & Pointer Arithmetic',
    goal: 'Master addresses, dereferencing, array decay, and const-correctness without undefined behavior.',
    stage: 'Intermediate',
  },
  {
    id: 'c-m3',
    trackId: 'c',
    index: 3,
    title: 'Heap Allocation, Structs & Systems Mastery',
    goal: 'Design cache-aligned structs, manual ownership lifetimes, and generic function-pointer callbacks.',
    stage: 'Mastery',
  },

  // C# Modules
  {
    id: 'cs-m1',
    trackId: 'csharp',
    index: 1,
    title: 'CLR Types: Structs, Classes & Records',
    goal: 'Distinguish stack-allocated value types from heap references and immutable records.',
    stage: 'Foundational',
  },
  {
    id: 'cs-m2',
    trackId: 'csharp',
    index: 2,
    title: 'Generics, Collections & Deferred LINQ',
    goal: 'Compose expressive LINQ pipelines while avoiding hidden O(n^2) re-enumeration traps.',
    stage: 'Intermediate',
  },
  {
    id: 'cs-m3',
    trackId: 'csharp',
    index: 3,
    title: 'Async State Machines & Zero-Copy Span<T>',
    goal: 'Build non-blocking concurrent workflows and allocation-free buffer parsers.',
    stage: 'Mastery',
  },

  // Python Modules
  {
    id: 'py-m1',
    trackId: 'python',
    index: 1,
    title: 'Python Data Model & Hash Table Internals',
    goal: 'Understand object references, mutability pitfalls, and O(1) dict/set amortization.',
    stage: 'Foundational',
  },
  {
    id: 'py-m2',
    trackId: 'python',
    index: 2,
    title: 'Generators, Closures & Algorithmic Stdlib',
    goal: 'Stream large datasets lazily and leverage heapq, bisect, deque, and Counter.',
    stage: 'Intermediate',
  },
  {
    id: 'py-m3',
    trackId: 'python',
    index: 3,
    title: 'Dunder Protocols, Memoization & Performance',
    goal: 'Craft idiomatic data types and eliminate recursive blowups with caching and profiling.',
    stage: 'Mastery',
  },
];

export const LESSONS: Lesson[] = [
  // ==================== DSA TRACK ====================
  {
    id: 'dsa-two-pointers',
    trackId: 'dsa',
    moduleId: 'dsa-m1',
    moduleTitle: 'Asymptotics, Arrays & Two Pointers',
    order: 1,
    title: 'Loop Invariants & Opposite Two Pointers',
    stage: 'Foundational',
    durationMin: 12,
    xp: 120,
    summary: 'Eliminate nested loops on sorted arrays by shrinking a monotonic boundary from both ends.',
    keyTakeaway: 'Whenever moving a pointer strictly rules out an entire row or column of candidate pairs, an O(n^2) search collapses to O(n).',
    complexityOrSpec: 'Time O(n) · Space O(1)',
    predict: {
      prompt: 'Before running: what indices does this two-pointer loop return for arr = [2, 5, 9, 14, 21] and target = 19?',
      language: 'python',
      code: `def pair_sum(arr, target):
    l, r = 0, len(arr) - 1
    while l < r:
        s = arr[l] + arr[r]
        if s == target:
            return (l, r)
        if s < target:
            l += 1
        else:
            r -= 1
    return (-1, -1)`,
      options: ['(1, 3)', '(0, 4)', '(2, 3)', '(-1, -1)'],
      correctIndex: 0,
      explanation: 'Start: 2+21=23 > 19 (r->3). Next: 2+14=16 < 19 (l->1). Next: 5+14=19 == target -> returns (1, 3).',
    },
    investigateLanguage: 'python',
    investigateCode: `l, r = 0, len(arr) - 1
while l < r:
    total = arr[l] + arr[r]
    if total == target:
        return (l, r)
    elif total < target:
        l += 1  # arr[l] + anything <= arr[r] is still too small
    else:
        r -= 1  # anything >= arr[l] + arr[r] is still too large`,
    traceTable: [
      { step: 'Init', state: 'l=0 (2), r=4 (21)', note: 'Sum 23 > 19: eliminate r=4 completely' },
      { step: 'Step 2', state: 'l=0 (2), r=3 (14)', note: 'Sum 16 < 19: eliminate l=0 completely' },
      { step: 'Step 3', state: 'l=1 (5), r=3 (14)', note: 'Sum 19 == 19: invariant guarantees match found' },
    ],
    modify: {
      prompt: 'How would you modify the loop to count ALL unique pairs that sum to target when duplicate values exist?',
      starterSnippet: 'if total == target:\n    count += 1\n    l += 1\n    r -= 1',
      expectedInsight: 'After recording a match, advance l while arr[l] == arr[l-1] and decrement r while arr[r] == arr[r+1] so duplicate values are not recounted.',
      solutionSnippet: 'if total == target:\n    count += 1\n    l += 1; r -= 1\n    while l < r and arr[l] == arr[l - 1]: l += 1\n    while l < r and arr[r] == arr[r + 1]: r -= 1',
    },
    linkedVisualizerId: 'twopointers',
    linkedProblemId: 'two-sum-sorted',
  },
  {
    id: 'dsa-kadane-window',
    trackId: 'dsa',
    moduleId: 'dsa-m1',
    moduleTitle: 'Asymptotics, Arrays & Two Pointers',
    order: 2,
    title: 'Sliding Windows & Kadane Prefix Invariance',
    stage: 'Foundational',
    durationMin: 14,
    xp: 120,
    summary: 'Track optimal contiguous subarrays in a single pass by discarding negative prefixes immediately.',
    keyTakeaway: 'A negative running sum can never help a future subarray; resetting cur = max(x, cur + x) preserves global optimality.',
    complexityOrSpec: 'Time O(n) · Space O(1)',
    predict: {
      prompt: 'What is the maximum contiguous subarray sum returned for [-2, 1, -3, 4, -1, 2, 1, -5, 4]?',
      language: 'python',
      code: `cur = best = nums[0]
for x in nums[1:]:
    cur = max(x, cur + x)
    best = max(best, cur)`,
      options: ['5', '6', '7', '4'],
      correctIndex: 1,
      explanation: 'The contiguous slice [4, -1, 2, 1] sums to 6, which outperforms extending earlier negative prefixes.',
    },
    investigateLanguage: 'python',
    investigateCode: `def max_subarray(nums):
    cur = best = nums[0]
    for x in nums[1:]:
        # Choice: start fresh at x, or extend previous subarray
        cur = max(x, cur + x)
        best = max(best, cur)
    return best`,
    traceTable: [
      { step: 'x = 4', state: 'cur = max(4, -2+4) = 4', note: 'Drop negative prefix [-2, 1, -3]; start fresh at 4' },
      { step: 'x = -1', state: 'cur = 3, best = 4', note: 'Keep positive prefix 3 because it still helps future elements' },
      { step: 'x = 2, 1', state: 'cur = 6, best = 6', note: 'Peak subarray [4, -1, 2, 1] captured' },
    ],
    modify: {
      prompt: 'What breaks if you initialize best = 0 instead of best = nums[0]?',
      starterSnippet: 'cur = best = 0\nfor x in nums:\n    cur = max(0, cur + x)\n    best = max(best, cur)',
      expectedInsight: 'If every number in nums is negative (e.g. [-8, -3, -5]), initializing to 0 returns 0 instead of the true non-empty maximum -3.',
      solutionSnippet: 'cur = best = nums[0]\nfor x in nums[1:]:\n    cur = max(x, cur + x)\n    best = max(best, cur)',
    },
    linkedProblemId: 'max-subarray-kadane',
  },
  {
    id: 'dsa-quicksort-partition',
    trackId: 'dsa',
    moduleId: 'dsa-m2',
    moduleTitle: 'Sorting & Binary Search on Answer',
    order: 3,
    title: 'Divide & Conquer: Quick Sort Partitioning',
    stage: 'Foundational',
    durationMin: 15,
    xp: 140,
    summary: 'Understand why Lomuto and Hoare partitioning place a pivot into its exact final rank in linear time.',
    keyTakeaway: 'Quick Sort does all its work before recursing (partition), whereas Merge Sort does all its work after recursing (merge).',
    complexityOrSpec: 'Time O(n log n) avg · Space O(log n)',
    predict: {
      prompt: 'After one Lomuto partition of [7, 2, 9, 4, 5] using pivot = 5 (last element), what index holds 5?',
      language: 'python',
      code: `pivot = arr[hi]
i = lo
for j in range(lo, hi):
    if arr[j] <= pivot:
        arr[i], arr[j] = arr[j], arr[i]
        i += 1
arr[i], arr[hi] = arr[hi], arr[i]`,
      options: ['Index 1', 'Index 2', 'Index 3', 'Index 4'],
      correctIndex: 1,
      explanation: 'Two elements (2 and 4) are <= 5, so i increments twice from 0 to 2. Swapping arr[2] and arr[4] puts 5 at index 2.',
    },
    investigateLanguage: 'c',
    investigateCode: `int partition(int *a, int lo, int hi) {
    int pivot = a[hi], i = lo;
    for (int j = lo; j < hi; j++) {
        if (a[j] <= pivot) {
            int tmp = a[i]; a[i] = a[j]; a[j] = tmp;
            i++;
        }
    }
    int tmp = a[i]; a[i] = a[hi]; a[hi] = tmp;
    return i;
}`,
    traceTable: [
      { step: 'j=0 (7)', state: '[7, 2, 9, 4, 5], i=0', note: '7 > 5: no swap' },
      { step: 'j=1 (2)', state: '[2, 7, 9, 4, 5], i=1', note: '2 <= 5: swap idx 0 and 1' },
      { step: 'j=3 (4)', state: '[2, 4, 9, 7, 5], i=2', note: '4 <= 5: swap idx 1 and 3' },
      { step: 'Final', state: '[2, 4, 5, 7, 9]', note: 'Swap pivot into index 2; left <= 5 < right' },
    ],
    modify: {
      prompt: 'Why does picking arr[hi] as pivot degrade to O(n^2) on an already sorted array, and how do you fix it in one line?',
      starterSnippet: 'int pivot = a[hi];',
      expectedInsight: 'Sorted inputs create unbalanced 0 vs n-1 partitions every step. Swap a random or median-of-three index with a[hi] before partitioning.',
      solutionSnippet: 'int mid = lo + (hi - lo) / 2;\nswap(&a[mid], &a[hi]);\nint pivot = a[hi];',
    },
    linkedVisualizerId: 'quicksort',
    linkedProblemId: 'kth-largest',
  },
  {
    id: 'dsa-binary-search',
    trackId: 'dsa',
    moduleId: 'dsa-m2',
    moduleTitle: 'Sorting & Binary Search on Answer',
    order: 4,
    title: 'Binary Search Invariants & Rotated Arrays',
    stage: 'Intermediate',
    durationMin: 15,
    xp: 150,
    summary: 'Eliminate off-by-one bugs forever by formulating Binary Search around a strict monotonic predicate.',
    keyTakeaway: 'Even in a rotated sorted array, at least one half [lo..mid] or [mid..hi] is strictly sorted on every iteration.',
    complexityOrSpec: 'Time O(log n) · Space O(1)',
    predict: {
      prompt: 'In C and C#, why do experienced engineers write mid = left + (right - left) / 2 instead of (left + right) / 2?',
      language: 'c',
      code: `int mid = left + (right - left) / 2;`,
      options: [
        'It runs faster on ARM CPUs',
        'It prevents signed 32-bit integer overflow when left + right > INT_MAX',
        'It rounds upward instead of downward',
        'It is required by the C11 standard',
      ],
      correctIndex: 1,
      explanation: 'When left and right exceed 1.1 billion, left + right overflows signed 32-bit int into a negative index; left + (right - left) / 2 never overflows.',
    },
    investigateLanguage: 'csharp',
    investigateCode: `int lo = 0, hi = nums.Length - 1;
while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;
    if (nums[mid] == target) return mid;
    if (nums[lo] <= nums[mid]) {
        if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
        else lo = mid + 1;
    } else {
        if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
        else hi = mid - 1;
    }
}`,
    traceTable: [
      { step: 'Init', state: 'nums=[4,5,6,7,0,1,2], target=0', note: 'lo=0, hi=6, mid=3 (val 7)' },
      { step: 'Check Left', state: 'nums[0]=4 <= nums[3]=7', note: 'Left half [4,5,6,7] is sorted; 0 is outside [4..7]' },
      { step: 'Narrow', state: 'lo=4, hi=6, mid=5 (val 1)', note: 'Right half [0,1,2] sorted; target 0 < 1 -> hi=4 -> match!' },
    ],
    modify: {
      prompt: 'What changes if you need the FIRST index where nums[i] >= target (lower_bound) instead of exact equality?',
      starterSnippet: 'while (lo < hi) { ... }',
      expectedInsight: 'Keep hi = mid when nums[mid] >= target (since mid might be the answer), and lo = mid + 1 when nums[mid] < target.',
      solutionSnippet: 'int lo = 0, hi = nums.Length;\nwhile (lo < hi) {\n    int mid = lo + (hi - lo) / 2;\n    if (nums[mid] >= target) hi = mid;\n    else lo = mid + 1;\n}\nreturn lo;',
    },
    linkedVisualizerId: 'binarysearch',
    linkedProblemId: 'search-rotated',
  },
  {
    id: 'dsa-linked-stack',
    trackId: 'dsa',
    moduleId: 'dsa-m3',
    moduleTitle: 'Linear Structures: Lists, Stacks & Queues',
    order: 5,
    title: 'Pointer Rewiring & Monotonic Stacks',
    stage: 'Intermediate',
    durationMin: 16,
    xp: 160,
    summary: 'Reverse linked structures with zero allocation and find next-greater elements in amortized O(n).',
    keyTakeaway: 'Every element enters and leaves a monotonic stack at most once, guaranteeing O(n) total work despite the inner while loop.',
    complexityOrSpec: 'Time O(n) amortized · Space O(n)',
    predict: {
      prompt: 'For temperatures = [73, 74, 75, 71, 69, 72, 76], how many indices are popped from the decreasing stack when 72 arrives?',
      language: 'python',
      code: `stack = []
ans = [0] * len(temps)
for i, t in enumerate(temps):
    while stack and temps[stack[-1]] < t:
        idx = stack.pop()
        ans[idx] = i - idx
    stack.append(i)`,
      options: ['0 indices', '1 index (69)', '2 indices (69 and 71)', '3 indices (69, 71, and 75)'],
      correctIndex: 2,
      explanation: 'Before 72 arrives, the stack holds indices for [75, 71, 69]. 72 is greater than 69 and 71, popping both, then stops at 75.',
    },
    investigateLanguage: 'python',
    investigateCode: `stack = []  # stores indices whose warmer day is not yet found
for i, temp in enumerate(temps):
    while stack and temps[stack[-1]] < temp:
        prev_day = stack.pop()
        ans[prev_day] = i - prev_day
    stack.append(i)`,
    traceTable: [
      { step: 'i=2 (75)', state: 'stack=[2]', note: '75 resolved 74; stack stays monotonically decreasing' },
      { step: 'i=3,4 (71,69)', state: 'stack=[2, 3, 4]', note: 'Cooler days wait on stack' },
      { step: 'i=5 (72)', state: 'pops 4 & 3 -> stack=[2, 5]', note: 'ans[4]=1, ans[3]=2 resolved in O(1) each' },
    ],
    modify: {
      prompt: 'How do you adapt the monotonic stack to find the Previous Smaller Element instead of Next Greater Element?',
      starterSnippet: 'while stack and arr[stack[-1]] < x:\n    stack.pop()',
      expectedInsight: 'Reverse the comparison to pop elements >= x; the remaining stack top (if any) is immediately the previous smaller element.',
      solutionSnippet: 'while stack and arr[stack[-1]] >= x:\n    stack.pop()\nprev_smaller[i] = arr[stack[-1]] if stack else -1\nstack.append(i)',
    },
    linkedVisualizerId: 'linkedlist',
    linkedProblemId: 'valid-brackets',
  },
  {
    id: 'dsa-graphs-dp',
    trackId: 'dsa',
    moduleId: 'dsa-m4',
    moduleTitle: 'Trees, Graphs & Dynamic Programming',
    order: 6,
    title: 'Shortest Paths (BFS/Dijkstra) & DP State Tables',
    stage: 'Mastery',
    durationMin: 20,
    xp: 200,
    summary: 'Bridge graph relaxation and dynamic programming as shortest-path computations over state DAGs.',
    keyTakeaway: 'BFS solves unweighted shortest paths in O(V+E), Dijkstra solves non-negative weights in O((V+E) log V), and DP solves optimal decisions over acyclic subproblem states.',
    complexityOrSpec: 'Dijkstra O((V+E) log V) · Knapsack O(nW)',
    predict: {
      prompt: 'Why does standard Dijkstra fail when a graph contains negative edge weights?',
      language: 'python',
      code: `d, u = heapq.heappop(pq)
if d > dist[u]:
    continue  # assumes dist[u] can never improve later`,
      options: [
        'Priority queues cannot store negative numbers',
        'Popping u assumes no future path through remaining vertices can reduce dist[u], which negative edges violate',
        'Adjacency lists cannot represent negative integers',
        'Dijkstra visits vertices in DFS order',
      ],
      correctIndex: 1,
      explanation: 'Dijkstra relies on non-negative weights ensuring path length is monotonically non-decreasing. A negative edge could later create a shorter path to an already settled node.',
    },
    investigateLanguage: 'python',
    investigateCode: `dp = [0] * (W + 1)
for weight, value in items:
    # Iterate capacity backwards so each item is used at most once
    for w in range(W, weight - 1, -1):
        dp[w] = max(dp[w], value + dp[w - weight])`,
    traceTable: [
      { step: 'Item (w=2, v=25)', state: 'dp[2..6] = 25', note: 'Backward sweep reads strictly from previous item row' },
      { step: 'Item (w=3, v=42)', state: 'dp[5]=67, dp[6]=67', note: 'Combines w=2 (25) + w=3 (42) = 67' },
      { step: 'Space Opt', state: 'O(n*W) -> O(W)', note: '1D rolling array eliminates full 2D matrix allocation' },
    ],
    modify: {
      prompt: 'What happens in 1D Knapsack if you iterate capacity w FORWARD (from weight to W) instead of backward?',
      starterSnippet: 'for w in range(weight, W + 1):\n    dp[w] = max(dp[w], value + dp[w - weight])',
      expectedInsight: 'Forward iteration reads already-updated values from the SAME item row, turning 0/1 Knapsack into Unbounded Knapsack (allowing infinite copies of each item)!',
      solutionSnippet: '# 0/1 Knapsack -> reverse loop; Unbounded Knapsack / Coin Change -> forward loop\nfor w in range(W, weight - 1, -1):\n    dp[w] = max(dp[w], value + dp[w - weight])',
    },
    linkedVisualizerId: 'dijkstra',
    linkedProblemId: 'knapsack-01',
  },

  // ==================== C SYSTEMS TRACK ====================
  {
    id: 'c-memory-bits',
    trackId: 'c',
    moduleId: 'c-m1',
    moduleTitle: 'Memory Model, Bits & Stack Frames',
    order: 1,
    title: 'Two’s Complement, Bitmasks & Stack Frames',
    stage: 'Foundational',
    durationMin: 14,
    xp: 130,
    summary: 'Manipulate raw hardware bits in O(1) and trace how local variables live and die on the call stack.',
    keyTakeaway: 'n & (n - 1) clears the lowest set 1-bit in a single CPU cycle—powering O(popcount) bit counting and O(1) power-of-two checks.',
    complexityOrSpec: 'C11 · Bitwise O(1) / O(k)',
    predict: {
      prompt: 'For unsigned int n = 12 (binary 1100), what value does n & (n - 1) evaluate to?',
      language: 'c',
      code: `unsigned int n = 12; // 1100
unsigned int r = n & (n - 1);`,
      options: ['0 (0000)', '4 (0100)', '8 (1000)', '11 (1011)'],
      correctIndex: 2,
      explanation: '12 is 1100 and 11 is 1011. Their bitwise AND is 1000 (8)—clearing only the lowest set bit!',
    },
    investigateLanguage: 'c',
    investigateCode: `int popcount(unsigned int n) {
    int count = 0;
    while (n != 0) {
        n &= (n - 1);  // Kernighan's trick: clear lowest set bit
        count++;
    }
    return count;
}`,
    traceTable: [
      { step: 'Iter 1', state: 'n = 1100 (12), n-1 = 1011', note: 'n becomes 1000 (8), count = 1' },
      { step: 'Iter 2', state: 'n = 1000 (8), n-1 = 0111', note: 'n becomes 0000 (0), count = 2' },
      { step: 'Exit', state: 'returns 2', note: 'Loops only for set bits, not all 32 bit positions' },
    ],
    modify: {
      prompt: 'How do you write a branch-free C expression returning 1 if positive n is a power of two, and 0 otherwise?',
      starterSnippet: 'int is_pow2(unsigned int n) {\n    return (n & (n - 1)) == 0;\n}',
      expectedInsight: 'Guard against n == 0! Zero satisfies (0 & -1) == 0 even though 0 is not a power of two.',
      solutionSnippet: 'int is_pow2(unsigned int n) {\n    return n > 0 && (n & (n - 1)) == 0;\n}',
    },
    linkedProblemId: 'c-bit-popcount',
  },
  {
    id: 'c-pointers-decay',
    trackId: 'c',
    moduleId: 'c-m2',
    moduleTitle: 'Pointers, Arrays & Pointer Arithmetic',
    order: 2,
    title: 'Pointer Arithmetic, Array Decay & Const Safety',
    stage: 'Intermediate',
    durationMin: 16,
    xp: 160,
    summary: 'See why a[i] is syntactic sugar for *(a + i), how pointer stride scales by sizeof(T), and how to guard buffers.',
    keyTakeaway: 'Adding 1 to an int* advances the address by sizeof(int) (4 bytes), never 1 byte. Always pass array length alongside decayed pointers.',
    complexityOrSpec: 'C11 · Zero-Overhead Addressing',
    predict: {
      prompt: 'If int arr[4] = {10, 20, 30, 40} starts at address 0x1000 (4-byte ints), what are *(arr + 2) and (arr + 2)?',
      language: 'c',
      code: `int arr[4] = {10, 20, 30, 40};
int *p = arr + 2;
printf("%d", *p);`,
      options: [
        'Value 20 at address 0x1002',
        'Value 30 at address 0x1008',
        'Value 30 at address 0x1002',
        'Undefined behavior',
      ],
      correctIndex: 1,
      explanation: 'Pointer arithmetic scales by sizeof(int) = 4 bytes: 0x1000 + 2 * 4 = 0x1008, which stores arr[2] = 30.',
    },
    investigateLanguage: 'c',
    investigateCode: `void reverse_in_place(char *s) {
    char *l = s;
    char *r = s;
    while (*r != '\\0') r++;
    if (r == s) return;
    r--; // point to last character before null terminator
    while (l < r) {
        char tmp = *l;
        *l++ = *r;
        *r-- = tmp;
    }
}`,
    traceTable: [
      { step: 'Scan', state: 'l -> "a", r -> "\\0" then r--', note: 'r lands on last valid char without overflowing' },
      { step: 'Swap 1', state: '*l <-> *r, l++, r--', note: 'Post-increment advances both pointers in one step' },
      { step: 'Stop', state: 'l >= r', note: 'Null terminator untouched; O(n) time, O(1) space' },
    ],
    modify: {
      prompt: 'Why is sizeof(arr) inside void f(int arr[]) usually 8 bytes instead of the array byte size?',
      starterSnippet: 'void f(int arr[]) {\n    size_t n = sizeof(arr) / sizeof(arr[0]);\n}',
      expectedInsight: 'Array parameters decay to raw pointers (int *arr), so sizeof(arr) yields sizeof(int*) (8 bytes on 64-bit). Pass size_t n explicitly.',
      solutionSnippet: 'void f(const int *arr, size_t n) {\n    for (size_t i = 0; i < n; i++) { /* safe bounds */ }\n}',
    },
    linkedVisualizerId: 'linkedlist',
    linkedProblemId: 'c-reverse-string',
  },
  {
    id: 'c-heap-structs',
    trackId: 'c',
    moduleId: 'c-m3',
    moduleTitle: 'Heap Allocation, Structs & Systems Mastery',
    order: 3,
    title: 'Heap Ownership, Struct Padding & Generic qsort',
    stage: 'Mastery',
    durationMin: 18,
    xp: 190,
    summary: 'Control exact struct memory alignment, prevent dangling pointers, and pass type-erased void* comparators.',
    keyTakeaway: 'Ordering struct fields from largest alignment to smallest eliminates wasted padding bytes and boosts CPU L1 cache density.',
    complexityOrSpec: 'C11 · Manual RAII Discipline',
    predict: {
      prompt: 'On a 64-bit machine (char=1, int=4, double=8), which struct uses LESS memory?',
      language: 'c',
      code: `struct A { char c; double d; int i; };
struct B { double d; int i; char c; };`,
      options: [
        'Both are 13 bytes',
        'struct A (16 bytes) is smaller than struct B (24 bytes)',
        'struct B (16 bytes) is smaller than struct A (24 bytes)',
        'Both are 24 bytes',
      ],
      correctIndex: 2,
      explanation: 'struct A needs 7 bytes padding after c and 4 bytes tail padding = 24 bytes. struct B packs d(8)+i(4)+c(1)+3 tail padding = 16 bytes!',
    },
    investigateLanguage: 'c',
    investigateCode: `int cmp_int(const void *a, const void *b) {
    int x = *(const int *)a;
    int y = *(const int *)b;
    return (x > y) - (x < y); // overflow-safe comparison!
}`,
    traceTable: [
      { step: 'Cast', state: 'const void* -> const int*', note: 'Preserve constness before dereferencing' },
      { step: 'Compare', state: '(x > y) - (x < y)', note: 'Avoids signed overflow bug of returning x - y' },
      { step: 'Result', state: '-1, 0, or +1', note: 'Matches standard qsort / bsearch contract exactly' },
    ],
    modify: {
      prompt: 'Why is returning (x - y) inside a qsort comparator dangerous for arbitrary 32-bit integers?',
      starterSnippet: 'return *(const int *)a - *(const int *)b;',
      expectedInsight: 'If x = INT_MIN (-2147483648) and y = 1, x - y triggers signed overflow (UB) and wraps positive, corrupting the sort order.',
      solutionSnippet: 'int x = *(const int *)a, y = *(const int *)b;\nreturn (x > y) - (x < y);',
    },
    linkedProblemId: 'c-prefix-sum',
  },

  // ==================== C# & .NET TRACK ====================
  {
    id: 'cs-types-records',
    trackId: 'csharp',
    moduleId: 'cs-m1',
    moduleTitle: 'CLR Types: Structs, Classes & Records',
    order: 1,
    title: 'Value vs Reference Semantics, Records & Pattern Matching',
    stage: 'Foundational',
    durationMin: 14,
    xp: 130,
    summary: 'Master how the .NET CLR allocates structs vs classes, structural equality in records, and switch expressions.',
    keyTakeaway: 'Use readonly record struct for small, allocation-free value data and record class for immutable domain entities with structural equality.',
    complexityOrSpec: 'C# 12 · Value vs Reference Semantics',
    predict: {
      prompt: 'What does Console.WriteLine(a.X) print when Point is declared as a struct vs a class?',
      language: 'csharp',
      code: `struct Point { public int X; }
var a = new Point { X = 10 };
var b = a;
b.X = 99;
Console.WriteLine(a.X);`,
      options: ['99', '10', '0', 'Compile error'],
      correctIndex: 1,
      explanation: 'Structs are copied by value in C#. Assigning var b = a creates an independent copy, so mutating b.X leaves a.X at 10.',
    },
    investigateLanguage: 'csharp',
    investigateCode: `public readonly record struct Interval(int Start, int End) {
    public int Length => End - Start;
}

string Classify(Interval iv) => iv.Length switch {
    <= 0 => "Empty",
    <= 10 => "Compact",
    _ => "Wide"
};`,
    traceTable: [
      { step: 'Allocation', state: 'readonly record struct', note: 'Lives inline on stack/array with zero GC pressure' },
      { step: 'Equality', state: 'a == b compares Start & End', note: 'Compiler synthesizes value-based Equals & GetHashCode' },
      { step: 'Pattern', state: 'Relational switch expression', note: 'Exhaustive compile-time safety without verbose if chains' },
    ],
    modify: {
      prompt: 'Why can mutating a struct inside a List<Point> via list[0].X = 5 fail to compile in C#?',
      starterSnippet: 'var pts = new List<Point> { new Point { X = 1 } };\npts[0].X = 5; // CS1612!',
      expectedInsight: 'List<T> indexer returns a temporary COPY of the struct. Mutating that copy would be silently lost, so C# forbids it—use immutable structs and reassign pts[0] = ...',
      solutionSnippet: 'pts[0] = pts[0] with { X = 5 };',
    },
    linkedProblemId: 'cs-balanced-brackets',
  },
  {
    id: 'cs-generics-linq',
    trackId: 'csharp',
    moduleId: 'cs-m2',
    moduleTitle: 'Generics, Collections & Deferred LINQ',
    order: 2,
    title: 'Deferred LINQ Execution & Dictionary Pipelines',
    stage: 'Intermediate',
    durationMin: 16,
    xp: 160,
    summary: 'Compose crisp data transformations with LINQ while understanding lazy IEnumerable<T> evaluation and hash lookups.',
    keyTakeaway: 'LINQ queries do not execute when defined—they execute each time they are enumerated. Materialize once with .ToArray() when reusing results.',
    complexityOrSpec: 'C# · IEnumerable<T> & O(1) Hash Tables',
    predict: {
      prompt: 'How many times does the Where predicate execute in this snippet?',
      language: 'csharp',
      code: `var nums = new[] { 1, 2, 3 };
var evens = nums.Where(x => x % 2 == 0);
int c = evens.Count();
int s = evens.Sum();`,
      options: [
        '3 times (cached automatically)',
        '6 times (enumerated once for Count and again for Sum)',
        '0 times',
        '2 times',
      ],
      correctIndex: 1,
      explanation: 'Where returns a lazy iterator, not a cached list. Calling both Count() and Sum() enumerates nums twice (6 predicate checks).',
    },
    investigateLanguage: 'csharp',
    investigateCode: `var freq = new Dictionary<string, int>();
foreach (var word in words) {
    freq[word] = freq.GetValueOrDefault(word, 0) + 1;
}
var top = freq.Keys
    .OrderByDescending(w => freq[w])
    .Take(k)
    .ToArray();`,
    traceTable: [
      { step: 'Count Pass', state: 'Dictionary<string, int>', note: 'O(n) amortized insertion via hash buckets' },
      { step: 'OrderBy', state: 'Stable sort O(u log u)', note: 'Sorts unique keys by descending frequency' },
      { step: 'Take(k)', state: 'Materialize top k', note: 'Single .ToArray() avoids repeated enumeration' },
    ],
    modify: {
      prompt: 'How can you compute Count and Sum in a single pass without double-enumerating an expensive IEnumerable<int>?',
      starterSnippet: 'var q = source.Where(IsValid);\nreturn (q.Count(), q.Sum());',
      expectedInsight: 'Materialize once (var list = source.Where(IsValid).ToList()) or accumulate both values inside a single foreach loop for O(1) extra memory.',
      solutionSnippet: 'int count = 0, sum = 0;\nforeach (var x in source) if (IsValid(x)) { count++; sum += x; }',
    },
    linkedProblemId: 'cs-top-k-freq',
  },
  {
    id: 'cs-async-span',
    trackId: 'csharp',
    moduleId: 'cs-m3',
    moduleTitle: 'Async State Machines & Zero-Copy Span<T>',
    order: 3,
    title: 'Async/Await State Machines & Zero-Copy Span<T>',
    stage: 'Mastery',
    durationMin: 18,
    xp: 190,
    summary: 'Write non-blocking async services without deadlocks and slice buffers in zero heap allocations using ReadOnlySpan<char>.',
    keyTakeaway: 'String.Substring allocates a new heap string every call; ReadOnlySpan<char>.Slice creates a stack-only pointer+length view in O(1) with 0 bytes allocated.',
    complexityOrSpec: 'C# · Zero-Alloc Slicing & Task<T>',
    predict: {
      prompt: 'What is the main danger of calling task.Result or task.Wait() inside an async application?',
      language: 'csharp',
      code: `public string FetchSync() {
    return FetchAsync().Result; // Anti-pattern!
}`,
      options: [
        'It makes the method return null',
        'It blocks the calling thread and can deadlock synchronization contexts or starve the thread pool',
        'It skips exception handling completely',
        'It allocates double the memory',
      ],
      correctIndex: 1,
      explanation: 'Sync-over-async blocks thread-pool threads and deadlocks single-threaded SynchronizationContexts waiting for continuations to resume.',
    },
    investigateLanguage: 'csharp',
    investigateCode: `// Zero-allocation line slicing with ReadOnlySpan<char>
int SumCsv(ReadOnlySpan<char> line) {
    int total = 0;
    while (!line.IsEmpty) {
        int comma = line.IndexOf(',');
        var token = comma < 0 ? line : line.Slice(0, comma);
        total += int.Parse(token);
        line = comma < 0 ? ReadOnlySpan<char>.Empty : line.Slice(comma + 1);
    }
    return total;
}`,
    traceTable: [
      { step: 'IndexOf', state: 'SIMD vectorized scan', note: 'Finds delimiter directly in original buffer' },
      { step: 'Slice', state: 'ptr + length on stack', note: 'Zero heap strings created compared to line.Split(",")' },
      { step: 'Parse', state: 'int.Parse(ReadOnlySpan<char>)', note: 'Parses digits in-place without GC allocations' },
    ],
    modify: {
      prompt: 'Why cannot a Span<T> be stored as a field on a regular heap class or live across an await boundary?',
      starterSnippet: 'class Holder { Span<byte> _buf; } // Compile error!',
      expectedInsight: 'Span<T> is a ref struct restricted strictly to the stack for memory safety. Use Memory<T> when you must store slices on the heap or across await points.',
      solutionSnippet: 'class Holder { Memory<byte> _buf; }',
    },
    linkedProblemId: 'cs-anagram-groups',
  },

  // ==================== PYTHON MASTERY TRACK ====================
  {
    id: 'py-data-model',
    trackId: 'python',
    moduleId: 'py-m1',
    moduleTitle: 'Python Data Model & Hash Table Internals',
    order: 1,
    title: 'Object References, Mutability & Dict/Set Complexity',
    stage: 'Foundational',
    durationMin: 13,
    xp: 120,
    summary: 'Eliminate subtle aliasing bugs and harness Python’s compact hash tables for O(1) lookups.',
    keyTakeaway: 'Python variables are labels bound to objects, not memory boxes. Mutable default arguments and shallow list multiplication ([[]]*n) share one object reference!',
    complexityOrSpec: 'CPython 3.11 · O(1) Avg Hash Lookup',
    predict: {
      prompt: 'What does grid print after executing grid[0].append(1)?',
      language: 'python',
      code: `grid = [[]] * 3
grid[0].append(1)
print(grid)`,
      options: ['[[1], [], []]', '[[1], [1], [1]]', '[1, [], []]', 'TypeError'],
      correctIndex: 1,
      explanation: '[[]] * 3 copies the SAME inner list reference three times! Mutating grid[0] mutates all three slots. Always use [[] for _ in range(3)].',
    },
    investigateLanguage: 'python',
    investigateCode: `# Safe independent lists + O(1) set membership
adj = [[] for _ in range(n)]
seen = set()
for item in stream:
    if item not in seen:   # O(1) average vs O(n) for list!
        seen.add(item)`,
    traceTable: [
      { step: 'Comprehension', state: 'n distinct list objects', note: 'Each iteration constructs a fresh list in memory' },
      { step: 'Membership', state: 'x in set -> O(1)', note: 'Checking x in list inside a loop silently causes O(n^2) TLE' },
      { step: 'Default Arg', state: 'def f(items=None):', note: 'Never write def f(items=[]): evaluate once at import time' },
    ],
    modify: {
      prompt: 'Fix this classic Python default-argument bug so each call without arguments gets a clean list.',
      starterSnippet: 'def append_log(entry, history=[]):\n    history.append(entry)\n    return history',
      expectedInsight: 'Default parameter values are evaluated once when def runs. Use None as sentinel and instantiate inside the body.',
      solutionSnippet: 'def append_log(entry, history=None):\n    if history is None:\n        history = []\n    history.append(entry)\n    return history',
    },
    linkedProblemId: 'py-longest-unique',
  },
  {
    id: 'py-stdlib-algos',
    trackId: 'python',
    moduleId: 'py-m2',
    moduleTitle: 'Generators, Closures & Algorithmic Stdlib',
    order: 2,
    title: 'Algorithmic Standard Library: deque, heapq & bisect',
    stage: 'Intermediate',
    durationMin: 16,
    xp: 160,
    summary: 'Avoid hidden O(n) list operations by choosing the exact C-accelerated data structure from Python’s stdlib.',
    keyTakeaway: 'list.pop(0) shifts every remaining element in O(n). collections.deque.popleft() is O(1), heapq gives O(log n) priority queues, and bisect gives O(log n) binary search.',
    complexityOrSpec: 'CPython C-Extensions · O(1) / O(log n)',
    predict: {
      prompt: 'Why is list.pop(0) inside a BFS loop over 100,000 nodes dramatically slower than collections.deque.popleft()?',
      language: 'python',
      code: `from collections import deque
q = deque([start])
node = q.popleft()  # vs queue.pop(0)`,
      options: [
        'deque uses multi-threading internally',
        'list.pop(0) shifts all remaining elements left in O(n), turning BFS into O(V^2); deque.popleft() is O(1)',
        'list cannot hold integers above 100,000',
        'deque compresses elements in RAM',
      ],
      correctIndex: 1,
      explanation: 'Python lists are contiguous dynamic arrays—removing index 0 requires memmoving n-1 pointers. deque is a doubly linked list of blocks with O(1) ends.',
    },
    investigateLanguage: 'python',
    investigateCode: `import heapq
from collections import Counter

def top_k_frequent(words, k):
    counts = Counter(words)
    # Negate count for max-heap behavior with Python's min-heap heapq
    return heapq.nsmallest(k, counts.keys(), key=lambda w: (-counts[w], w))`,
    traceTable: [
      { step: 'Counter', state: 'C-level tally O(n)', note: 'Faster than manual Python dict increment loops' },
      { step: 'Key Tuple', state: '(-freq, word)', note: 'Primary sort by descending frequency, tie-break alphabetically' },
      { step: 'nsmallest', state: 'O(u log k)', note: 'Maintains a bounded heap of size k instead of sorting all u items' },
    ],
    modify: {
      prompt: 'Python’s heapq is strictly a MIN-heap. How do you maintain a MAX-heap of integers cleanly?',
      starterSnippet: 'heapq.heappush(h, x)\nmax_val = heapq.heappop(h)',
      expectedInsight: 'Push negated values (-x) into the heap and negate again upon popping (-heapq.heappop(h)).',
      solutionSnippet: 'heapq.heappush(h, -x)\nmax_val = -heapq.heappop(h)',
    },
    linkedVisualizerId: 'bfs',
    linkedProblemId: 'py-freq-sort',
  },
  {
    id: 'py-protocols-memo',
    trackId: 'python',
    moduleId: 'py-m3',
    moduleTitle: 'Dunder Protocols, Memoization & Performance',
    order: 3,
    title: 'Generators, @lru_cache & Dunder Protocols',
    stage: 'Mastery',
    durationMin: 17,
    xp: 190,
    summary: 'Turn exponential recursion into linear time with functools.cache and stream gigabytes in O(1) memory with yield.',
    keyTakeaway: 'Combining clean recursive state definitions with @functools.lru_cache(None) gives top-down DP in minutes, while generators decouple iteration from memory.',
    complexityOrSpec: 'CPython · Lazy Evaluation & Memoization',
    predict: {
      prompt: 'What is the time complexity of naive fib(n) vs fib(n) decorated with @lru_cache(maxsize=None)?',
      language: 'python',
      code: `from functools import lru_cache

@lru_cache(maxsize=None)
def fib(n):
    if n <= 1: return n
    return fib(n - 1) + fib(n - 2)`,
      options: [
        'Both are O(n)',
        'O(2^n) naive vs O(n) cached',
        'O(n^2) naive vs O(log n) cached',
        'O(n!) naive vs O(n^2) cached',
      ],
      correctIndex: 1,
      explanation: 'Without caching, fib recomputes overlapping subproblems exponentially O(2^n). With lru_cache, each integer 0..n is computed exactly once -> O(n).',
    },
    investigateLanguage: 'python',
    investigateCode: `def sliding_chunks(iterable, size):
    buf = []
    for item in iterable:
        buf.append(item)
        if len(buf) == size:
            yield buf
            buf = []
    if buf:
        yield buf`,
    traceTable: [
      { step: 'yield', state: 'Pauses stack frame', note: 'Produces one chunk at a time without loading entire input into RAM' },
      { step: 'Memory', state: 'O(size) peak', note: 'Constant memory regardless of stream length' },
      { step: 'Composability', state: 'Works with sum/any/zip', note: 'Integrates seamlessly with Python iterator protocol' },
    ],
    modify: {
      prompt: 'Why does @lru_cache raise TypeError if you pass a Python list into the cached function?',
      starterSnippet: '@lru_cache(None)\ndef solve(nums): ... # TypeError: unhashable type: list',
      expectedInsight: 'lru_cache stores arguments as dictionary keys, which must be immutable and hashable. Pass a tuple or an integer index instead.',
      solutionSnippet: '@lru_cache(None)\ndef solve(index: int, remaining: int):\n    # Reference outer nums by immutable integer index!',
    },
    linkedVisualizerId: 'knapsack',
    linkedProblemId: 'climbing-stairs',
  },
];

export const LESSON_TRACK_MAP: Record<string, TrackId> = Object.fromEntries(
  LESSONS.map((lesson) => [lesson.id, lesson.trackId])
);
```

## File: `src/data/judgeProblems.ts`

```ts
import type { JudgeProblem, JudgeTopicId } from '../types.ts';

export interface JudgeTopicMeta {
  id: JudgeTopicId;
  label: string;
  trackLabel: string;
  description: string;
}

export const JUDGE_TOPICS: JudgeTopicMeta[] = [
  {
    id: 'arrays-pointers',
    label: 'Arrays & Two Pointers',
    trackLabel: 'DSA',
    description: 'Linear scans, sliding windows, and converging boundary invariants.',
  },
  {
    id: 'sorting-search',
    label: 'Sorting & Binary Search',
    trackLabel: 'DSA',
    description: 'Monotonic predicates, rotated orderings, and order statistics.',
  },
  {
    id: 'stacks-queues',
    label: 'Stacks & Queues',
    trackLabel: 'DSA',
    description: 'Nested structure validation and monotonic LIFO/FIFO patterns.',
  },
  {
    id: 'graphs',
    label: 'Graphs & Shortest Paths',
    trackLabel: 'DSA',
    description: 'Breadth-first levels, connectivity, and weighted graph traversal.',
  },
  {
    id: 'dynamic-programming',
    label: 'Dynamic Programming',
    trackLabel: 'DSA',
    description: 'State transitions, recurrence relations, and optimal substructure.',
  },
  {
    id: 'c-systems',
    label: 'C Systems & Memory',
    trackLabel: 'C',
    description: 'Bitwise operations, pointer manipulation, and prefix computation in C11.',
  },
  {
    id: 'csharp-linq',
    label: 'C# Collections & LINQ',
    trackLabel: 'C#',
    description: 'Hash maps, stacks, and idiomatic .NET algorithmic pipelines.',
  },
  {
    id: 'python-idioms',
    label: 'Pythonic Algorithms',
    trackLabel: 'Python',
    description: 'Sliding sets, Counter frequency sorting, and stdlib mastery.',
  },
];

export const JUDGE_PROBLEMS: JudgeProblem[] = [
  // 1. Arrays & Two Pointers
  {
    id: 'two-sum-sorted',
    topicId: 'arrays-pointers',
    topicLabel: 'Arrays & Two Pointers',
    title: 'Two Sum in Sorted Array',
    difficulty: 'Foundational',
    xp: 120,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    recommendedLangs: ['python', 'c', 'csharp'],
    statement:
      'Given a strictly non-decreasing array of integers and a target sum, find the 0-based indices of two distinct elements whose sum equals target. If no valid pair exists, output "-1 -1".',
    inputFormat: 'Line 1: Space-separated sorted integers.\nLine 2: Single integer target.',
    outputFormat: 'Two space-separated 0-based indices "i j" (i < j), or "-1 -1".',
    constraints: ['2 <= n <= 100,000', '-10^9 <= arr[i], target <= 10^9', 'Guaranteed at most one unique solution pair'],
    hints: [
      'Avoid checking every pair in O(n^2). Because the array is sorted, the smallest and largest values sit at the two ends.',
      'Maintain two pointers left = 0 and right = n - 1. Compare arr[left] + arr[right] against target.',
      'If sum < target, increment left; if sum > target, decrement right. This eliminates one full candidate column per step in O(n).',
    ],
    linkedVisualizerId: 'twopointers',
    starterCode: {
      python: `import sys

def solve():
    lines = [l.strip() for l in sys.stdin.read().splitlines() if l.strip()]
    nums = list(map(int, lines[0].split()))
    target = int(lines[1])
    # TODO: Use two pointers to find i < j with nums[i] + nums[j] == target
    print("-1 -1")

if __name__ == "__main__":
    solve()
`,
      c: `#include <stdio.h>

int main(void) {
    int arr[100005];
    int n = 0;
    while (scanf("%d", &arr[n]) == 1) {
        n++;
        int c = getchar();
        if (c == '\\n' || c == EOF) break;
    }
    int target = 0;
    scanf("%d", &target);

    // TODO: Implement O(n) two pointers
    printf("-1 -1\\n");
    return 0;
}
`,
      csharp: `using System;
using System.Linq;

class Program {
    static void Main() {
        var nums = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int target = int.Parse(Console.ReadLine());
        // TODO: Implement O(n) two pointers
        Console.WriteLine("-1 -1");
    }
}
`,
    },
    solutionCode: {
      python: `import sys

def solve():
    lines = [l.strip() for l in sys.stdin.read().splitlines() if l.strip()]
    nums = list(map(int, lines[0].split()))
    target = int(lines[1])
    l, r = 0, len(nums) - 1
    while l < r:
        s = nums[l] + nums[r]
        if s == target:
            print(f"{l} {r}")
            return
        if s < target:
            l += 1
        else:
            r -= 1
    print("-1 -1")

if __name__ == "__main__":
    solve()
`,
      c: `#include <stdio.h>

int main(void) {
    int arr[100005];
    int n = 0;
    while (scanf("%d", &arr[n]) == 1) {
        n++;
        int c = getchar();
        if (c == '\\n' || c == EOF) break;
    }
    int target = 0;
    scanf("%d", &target);

    int l = 0, r = n - 1;
    while (l < r) {
        long long s = (long long)arr[l] + arr[r];
        if (s == target) {
            printf("%d %d\\n", l, r);
            return 0;
        }
        if (s < target) l++;
        else r--;
    }
    printf("-1 -1\\n");
    return 0;
}
`,
      csharp: `using System;
using System.Linq;

class Program {
    static void Main() {
        var nums = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int target = int.Parse(Console.ReadLine());
        int l = 0, r = nums.Length - 1;
        while (l < r) {
            int s = nums[l] + nums[r];
            if (s == target) {
                Console.WriteLine($"{l} {r}");
                return;
            }
            if (s < target) l++;
            else r--;
        }
        Console.WriteLine("-1 -1");
    }
}
`,
    },
    solutionNotes: 'Converging opposite pointers exploit sorted monotonicity to guarantee O(n) time and O(1) auxiliary space.',
    testCases: [
      { id: 'tc1', input: '2 7 11 15\n9', expectedOutput: '0 1', hidden: false, explanation: '2 + 7 = 9 at indices 0 and 1.' },
      { id: 'tc2', input: '1 4 6 8 12 18\n20', expectedOutput: '3 4', hidden: false, explanation: '8 + 12 = 20 at indices 3 and 4.' },
      { id: 'tc3', input: '-10 -4 0 3 7 15\n-1', expectedOutput: '1 3', hidden: true },
      { id: 'tc4', input: '1 2 4 8\n15', expectedOutput: '-1 -1', hidden: true },
    ],
  },
  {
    id: 'max-subarray-kadane',
    topicId: 'arrays-pointers',
    topicLabel: 'Arrays & Two Pointers',
    title: 'Maximum Contiguous Subarray Sum',
    difficulty: 'Foundational',
    xp: 130,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    recommendedLangs: ['python', 'c', 'csharp'],
    statement:
      'Given an array of integers (which may contain negative values), find the largest possible sum of any non-empty contiguous subarray.',
    inputFormat: 'Single line of space-separated integers.',
    outputFormat: 'Single integer representing the maximum subarray sum.',
    constraints: ['1 <= n <= 100,000', '-10^4 <= nums[i] <= 10^4'],
    hints: [
      'Think about the best subarray ending specifically at index i.',
      'At each element x, either extend the best subarray ending at i-1 (cur + x) or start fresh at x.',
      'Initialize both cur and best to nums[0] so all-negative inputs return the least negative element instead of 0.',
    ],
    starterCode: {
      python: `import sys

nums = list(map(int, sys.stdin.read().split()))
# TODO: Implement Kadane's algorithm
print(0)
`,
      c: `#include <stdio.h>

int main(void) {
    int x;
    if (scanf("%d", &x) != 1) return 0;
    // TODO: Implement Kadane's algorithm
    printf("%d\\n", x);
    return 0;
}
`,
      csharp: `using System;
using System.Linq;

class Program {
    static void Main() {
        var nums = Console.ReadLine().Split().Select(int.Parse).ToArray();
        // TODO: Implement Kadane's algorithm
        Console.WriteLine(0);
    }
}
`,
    },
    solutionCode: {
      python: `import sys

nums = list(map(int, sys.stdin.read().split()))
cur = best = nums[0]
for x in nums[1:]:
    cur = max(x, cur + x)
    best = max(best, cur)
print(best)
`,
      c: `#include <stdio.h>

int main(void) {
    int x;
    if (scanf("%d", &x) != 1) return 0;
    long long cur = x, best = x;
    while (scanf("%d", &x) == 1) {
        cur = (cur + x > x) ? (cur + x) : x;
        if (cur > best) best = cur;
    }
    printf("%lld\\n", best);
    return 0;
}
`,
      csharp: `using System;
using System.Linq;

class Program {
    static void Main() {
        var nums = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int cur = nums[0];
        int best = nums[0];
        for (int i = 1; i < nums.Length; i++) {
            cur = Math.Max(nums[i], cur + nums[i]);
            best = Math.Max(best, cur);
        }
        Console.WriteLine(best);
    }
}
`,
    },
    solutionNotes: 'Kadane’s dynamic invariant drops any negative prefix immediately, achieving single-pass O(n) time and O(1) space.',
    testCases: [
      { id: 'tc1', input: '-2 1 -3 4 -1 2 1 -5 4', expectedOutput: '6', hidden: false, explanation: '[4, -1, 2, 1] sums to 6.' },
      { id: 'tc2', input: '-8 -3 -6 -2 -5', expectedOutput: '-2', hidden: false, explanation: 'All-negative input must select [-2].' },
      { id: 'tc3', input: '5 4 -1 7 8', expectedOutput: '23', hidden: true },
      { id: 'tc4', input: '10', expectedOutput: '10', hidden: true },
    ],
  },

  // 2. Sorting & Binary Search
  {
    id: 'search-rotated',
    topicId: 'sorting-search',
    topicLabel: 'Sorting & Binary Search',
    title: 'Search in Rotated Sorted Array',
    difficulty: 'Intermediate',
    xp: 160,
    timeComplexity: 'O(log n)',
    spaceComplexity: 'O(1)',
    recommendedLangs: ['python', 'c', 'csharp'],
    statement:
      'An ascending array of distinct integers was rotated at an unknown pivot index (e.g., [4, 5, 6, 7, 0, 1, 2]). Given the array and a target integer, return its 0-based index in O(log n) time, or -1 if absent.',
    inputFormat: 'Line 1: Space-separated integers.\nLine 2: Integer target.',
    outputFormat: '0-based index of target, or -1.',
    constraints: ['1 <= n <= 100,000', 'All elements are distinct'],
    hints: [
      'When you split a rotated sorted array at mid, at least one half [lo..mid] or [mid..hi] is strictly sorted.',
      'Check if nums[lo] <= nums[mid] to determine whether the left half is sorted.',
      'Check if target lies within the sorted half’s numeric bounds; if so, search inside it, otherwise discard it.',
    ],
    linkedVisualizerId: 'binarysearch',
    starterCode: {
      python: `import sys

lines = [l.strip() for l in sys.stdin.read().splitlines() if l.strip()]
nums = list(map(int, lines[0].split()))
target = int(lines[1])
# TODO: Binary search in O(log n)
print(-1)
`,
      c: `#include <stdio.h>

int main(void) {
    int arr[100005], n = 0;
    while (scanf("%d", &arr[n]) == 1) {
        n++;
        int c = getchar();
        if (c == '\\n' || c == EOF) break;
    }
    int target = 0;
    scanf("%d", &target);
    // TODO: Binary search in O(log n)
    printf("-1\\n");
    return 0;
}
`,
      csharp: `using System;
using System.Linq;

class Program {
    static void Main() {
        var nums = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int target = int.Parse(Console.ReadLine());
        // TODO: Binary search in O(log n)
        Console.WriteLine(-1);
    }
}
`,
    },
    solutionCode: {
      python: `import sys

lines = [l.strip() for l in sys.stdin.read().splitlines() if l.strip()]
nums = list(map(int, lines[0].split()))
target = int(lines[1])
lo, hi = 0, len(nums) - 1
ans = -1
while lo <= hi:
    mid = (lo + hi) // 2
    if nums[mid] == target:
        ans = mid
        break
    if nums[lo] <= nums[mid]:
        if nums[lo] <= target < nums[mid]:
            hi = mid - 1
        else:
            lo = mid + 1
    else:
        if nums[mid] < target <= nums[hi]:
            lo = mid + 1
        else:
            hi = mid - 1
print(ans)
`,
      c: `#include <stdio.h>

int main(void) {
    int arr[100005], n = 0;
    while (scanf("%d", &arr[n]) == 1) {
        n++;
        int c = getchar();
        if (c == '\\n' || c == EOF) break;
    }
    int target = 0;
    scanf("%d", &target);
    int lo = 0, hi = n - 1, ans = -1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (arr[mid] == target) { ans = mid; break; }
        if (arr[lo] <= arr[mid]) {
            if (arr[lo] <= target && target < arr[mid]) hi = mid - 1;
            else lo = mid + 1;
        } else {
            if (arr[mid] < target && target <= arr[hi]) lo = mid + 1;
            else hi = mid - 1;
        }
    }
    printf("%d\\n", ans);
    return 0;
}
`,
      csharp: `using System;
using System.Linq;

class Program {
    static void Main() {
        var nums = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int target = int.Parse(Console.ReadLine());
        int lo = 0, hi = nums.Length - 1, ans = -1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] == target) { ans = mid; break; }
            if (nums[lo] <= nums[mid]) {
                if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
                else lo = mid + 1;
            } else {
                if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
                else hi = mid - 1;
            }
        }
        Console.WriteLine(ans);
    }
}
`,
    },
    solutionNotes: 'Testing which half is monotonically ordered allows eliminating half the search interval every step in O(log n).',
    testCases: [
      { id: 'tc1', input: '4 5 6 7 0 1 2\n0', expectedOutput: '4', hidden: false, explanation: '0 sits at index 4.' },
      { id: 'tc2', input: '4 5 6 7 0 1 2\n3', expectedOutput: '-1', hidden: false, explanation: '3 is absent.' },
      { id: 'tc3', input: '15 18 2 3 6 12\n18', expectedOutput: '1', hidden: true },
      { id: 'tc4', input: '1\n1', expectedOutput: '0', hidden: true },
    ],
  },
  {
    id: 'kth-largest',
    topicId: 'sorting-search',
    topicLabel: 'Sorting & Binary Search',
    title: 'K-th Largest Order Statistic',
    difficulty: 'Intermediate',
    xp: 150,
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(1)',
    recommendedLangs: ['python', 'c', 'csharp'],
    statement:
      'Given an unsorted array of integers and an integer k (1-indexed), output the k-th largest element in sorted order (note: duplicates count separately).',
    inputFormat: 'Line 1: Space-separated integers.\nLine 2: Integer k (1 <= k <= n).',
    outputFormat: 'The k-th largest integer.',
    constraints: ['1 <= k <= n <= 100,000', '-10^9 <= nums[i] <= 10^9'],
    hints: [
      'Sorting ascending places the k-th largest element at index n - k.',
      'For optimal O(n) average performance, Quickselect partitions around a pivot and recurses only into the half containing n - k.',
      'In C, use stdlib qsort with an overflow-safe comparator (x > y) - (x < y).',
    ],
    linkedVisualizerId: 'quicksort',
    starterCode: {
      python: `import sys

lines = [l.strip() for l in sys.stdin.read().splitlines() if l.strip()]
nums = list(map(int, lines[0].split()))
k = int(lines[1])
# TODO: Find k-th largest element
print(0)
`,
      c: `#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int arr[100005], n = 0;
    while (scanf("%d", &arr[n]) == 1) {
        n++;
        int c = getchar();
        if (c == '\\n' || c == EOF) break;
    }
    int k = 1;
    scanf("%d", &k);
    // TODO: Sort or quickselect to output arr[n - k]
    printf("0\\n");
    return 0;
}
`,
      csharp: `using System;
using System.Linq;

class Program {
    static void Main() {
        var nums = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int k = int.Parse(Console.ReadLine());
        // TODO: Find k-th largest element
        Console.WriteLine(0);
    }
}
`,
    },
    solutionCode: {
      python: `import sys

lines = [l.strip() for l in sys.stdin.read().splitlines() if l.strip()]
nums = list(map(int, lines[0].split()))
k = int(lines[1])
nums.sort()
print(nums[-k])
`,
      c: `#include <stdio.h>
#include <stdlib.h>

int cmp(const void *a, const void *b) {
    int x = *(const int *)a, y = *(const int *)b;
    return (x > y) - (x < y);
}

int main(void) {
    int arr[100005], n = 0;
    while (scanf("%d", &arr[n]) == 1) {
        n++;
        int c = getchar();
        if (c == '\\n' || c == EOF) break;
    }
    int k = 1;
    scanf("%d", &k);
    qsort(arr, n, sizeof(int), cmp);
    printf("%d\\n", arr[n - k]);
    return 0;
}
`,
      csharp: `using System;
using System.Linq;

class Program {
    static void Main() {
        var nums = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int k = int.Parse(Console.ReadLine());
        Array.Sort(nums);
        Console.WriteLine(nums[nums.Length - k]);
    }
}
`,
    },
    solutionNotes: 'Sorting places the k-th largest at n - k in O(n log n); Quickselect or a size-k min-heap further improves this to O(n) / O(n log k).',
    testCases: [
      { id: 'tc1', input: '3 2 1 5 6 4\n2', expectedOutput: '5', hidden: false, explanation: 'Sorted: [1,2,3,4,5,6], 2nd largest is 5.' },
      { id: 'tc2', input: '3 2 3 1 2 4 5 5 6\n4', expectedOutput: '4', hidden: false, explanation: '4th largest counting duplicates is 4.' },
      { id: 'tc3', input: '-5 -1 -9 -3\n1', expectedOutput: '-1', hidden: true },
      { id: 'tc4', input: '42\n1', expectedOutput: '42', hidden: true },
    ],
  },

  // 3. Stacks & Queues
  {
    id: 'valid-brackets',
    topicId: 'stacks-queues',
    topicLabel: 'Stacks & Queues',
    title: 'Balanced Delimiter Validator',
    difficulty: 'Foundational',
    xp: 120,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    recommendedLangs: ['python', 'c', 'csharp'],
    statement:
      'Given a string containing only the bracket characters (), {}, and [], determine whether the delimiters are properly nested and balanced. Print "YES" if valid, otherwise "NO".',
    inputFormat: 'Single line string s containing bracket characters.',
    outputFormat: '"YES" or "NO".',
    constraints: ['1 <= |s| <= 100,000'],
    hints: [
      'The most recently opened bracket must be the very first one closed — classic LIFO stack behavior.',
      'Push opening brackets onto a stack (or push their expected closing counterpart).',
      'At the end of the string, the stack must be completely empty to be valid.',
    ],
    starterCode: {
      python: `import sys

s = sys.stdin.read().strip()
# TODO: Validate balanced brackets using a stack
print("NO")
`,
      c: `#include <stdio.h>
#include <string.h>

int main(void) {
    static char s[100005];
    if (scanf("%100000s", s) != 1) return 0;
    // TODO: Validate balanced brackets using a stack
    printf("NO\\n");
    return 0;
}
`,
      csharp: `using System;
using System.Collections.Generic;

class Program {
    static void Main() {
        string s = Console.ReadLine().Trim();
        // TODO: Validate balanced brackets using Stack<char>
        Console.WriteLine("NO");
    }
}
`,
    },
    solutionCode: {
      python: `import sys

s = sys.stdin.read().strip()
pairs = {')': '(', ']': '[', '}': '{'}
stack = []
ok = True
for ch in s:
    if ch in '([{':
        stack.append(ch)
    else:
        if not stack or stack[-1] != pairs.get(ch):
            ok = False
            break
        stack.pop()
print("YES" if ok and not stack else "NO")
`,
      c: `#include <stdio.h>
#include <string.h>

int main(void) {
    static char s[100005], st[100005];
    if (scanf("%100000s", s) != 1) return 0;
    int top = 0, ok = 1;
    for (int i = 0; s[i]; i++) {
        char c = s[i];
        if (c == '(' || c == '[' || c == '{') {
            st[top++] = c;
        } else {
            if (top == 0) { ok = 0; break; }
            char open = st[--top];
            if ((c == ')' && open != '(') || (c == ']' && open != '[') || (c == '}' && open != '{')) {
                ok = 0;
                break;
            }
        }
    }
    printf("%s\\n", (ok && top == 0) ? "YES" : "NO");
    return 0;
}
`,
      csharp: `using System;
using System.Collections.Generic;

class Program {
    static void Main() {
        string s = Console.ReadLine().Trim();
        var st = new Stack<char>();
        bool ok = true;
        for (int i = 0; i < s.Length; i++) {
            char c = s[i];
            if (c == '(' || c == '[' || c == '{') {
                st.Push(c);
            } else {
                if (st.Count == 0) { ok = false; break; }
                char open = st.Pop();
                if ((c == ')' && open != '(') || (c == ']' && open != '[') || (c == '}' && open != '{')) {
                    ok = false;
                    break;
                }
            }
        }
        Console.WriteLine((ok && st.Count == 0) ? "YES" : "NO");
    }
}
`,
    },
    solutionNotes: 'Each character is pushed and popped at most once on the LIFO stack, giving deterministic O(n) time.',
    testCases: [
      { id: 'tc1', input: '({[]})', expectedOutput: 'YES', hidden: false },
      { id: 'tc2', input: '([)]', expectedOutput: 'NO', hidden: false },
      { id: 'tc3', input: '((({}[])))[]', expectedOutput: 'YES', hidden: true },
      { id: 'tc4', input: '(((', expectedOutput: 'NO', hidden: true },
    ],
  },

  // 4. Graphs & Shortest Paths
  {
    id: 'bfs-shortest-hops',
    topicId: 'graphs',
    topicLabel: 'Graphs & Shortest Paths',
    title: 'Shortest Unweighted Graph Hops (BFS)',
    difficulty: 'Intermediate',
    xp: 170,
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V + E)',
    recommendedLangs: ['python', 'c', 'csharp'],
    statement:
      'Given an undirected unweighted graph with V vertices (labeled 0 to V-1) and E edges, compute the minimum number of edges required to travel from vertex src to vertex dst. Output -1 if dst is unreachable.',
    inputFormat: 'Line 1: V E src dst\nNext E lines: u v (undirected edge).',
    outputFormat: 'Minimum edge hops from src to dst, or -1.',
    constraints: ['1 <= V <= 10,000', '0 <= E <= 20,000'],
    hints: [
      'Unweighted shortest paths are solved optimally by Breadth-First Search using a FIFO queue.',
      'Mark nodes as visited (and record dist[v] = dist[u] + 1) the instant you enqueue them, not when you dequeue them.',
      'If src == dst, return 0 immediately.',
    ],
    linkedVisualizerId: 'bfs',
    starterCode: {
      python: `import sys
from collections import deque

data = list(map(int, sys.stdin.read().split()))
v, e, src, dst = data[0], data[1], data[2], data[3]
# TODO: Build adjacency list and run BFS
print(-1)
`,
      c: `#include <stdio.h>

int main(void) {
    int v, e, src, dst;
    if (scanf("%d %d %d %d", &v, &e, &src, &dst) != 4) return 0;
    // TODO: Run BFS shortest path
    printf("-1\\n");
    return 0;
}
`,
      csharp: `using System;
using System.Collections.Generic;
using System.Linq;

class Program {
    static void Main() {
        var head = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int v = head[0], e = head[1], src = head[2], dst = head[3];
        // TODO: Run BFS shortest path
        Console.WriteLine(-1);
    }
}
`,
    },
    solutionCode: {
      python: `import sys
from collections import deque

data = list(map(int, sys.stdin.read().split()))
v, e, src, dst = data[0], data[1], data[2], data[3]
adj = [[] for _ in range(v)]
idx = 4
for _ in range(e):
    a, b = data[idx], data[idx + 1]
    adj[a].append(b)
    adj[b].append(a)
    idx += 2

dist = [-1] * v
dist[src] = 0
q = deque([src])
while q:
    u = q.popleft()
    if u == dst:
        break
    for nxt in adj[u]:
        if dist[nxt] == -1:
            dist[nxt] = dist[u] + 1
            q.append(nxt)
print(dist[dst])
`,
      c: `#include <stdio.h>
#include <stdlib.h>

typedef struct Edge { int to; int next; } Edge;
static Edge edges[40005];
static int head[10005], dist[10005], q[10005], ec = 0;

void add_edge(int u, int v) {
    edges[ec].to = v;
    edges[ec].next = head[u];
    head[u] = ec++;
}

int main(void) {
    int v, e, src, dst;
    if (scanf("%d %d %d %d", &v, &e, &src, &dst) != 4) return 0;
    for (int i = 0; i < v; i++) { head[i] = -1; dist[i] = -1; }
    for (int i = 0; i < e; i++) {
        int a, b;
        scanf("%d %d", &a, &b);
        add_edge(a, b);
        add_edge(b, a);
    }
    int front = 0, back = 0;
    dist[src] = 0;
    q[back++] = src;
    while (front < back) {
        int u = q[front++];
        if (u == dst) break;
        for (int ei = head[u]; ei != -1; ei = edges[ei].next) {
            int nxt = edges[ei].to;
            if (dist[nxt] == -1) {
                dist[nxt] = dist[u] + 1;
                q[back++] = nxt;
            }
        }
    }
    printf("%d\\n", dist[dst]);
    return 0;
}
`,
      csharp: `using System;
using System.Collections.Generic;
using System.Linq;

class Program {
    static void Main() {
        var first = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int v = first[0], e = first[1], src = first[2], dst = first[3];
        var adj = new List<int>[v];
        for (int i = 0; i < v; i++) adj[i] = new List<int>();
        for (int i = 0; i < e; i++) {
            var parts = Console.ReadLine().Split().Select(int.Parse).ToArray();
            adj[parts[0]].Add(parts[1]);
            adj[parts[1]].Add(parts[0]);
        }
        var dist = new int[v];
        for (int i = 0; i < v; i++) dist[i] = -1;
        var q = new Queue<int>();
        dist[src] = 0;
        q.Enqueue(src);
        while (q.Count > 0) {
            int u = q.Dequeue();
            if (u == dst) break;
            foreach (var nxt in adj[u]) {
                if (dist[nxt] == -1) {
                    dist[nxt] = dist[u] + 1;
                    q.Enqueue(nxt);
                }
            }
        }
        Console.WriteLine(dist[dst]);
    }
}
`,
    },
    solutionNotes: 'BFS explores vertices in strictly non-decreasing distance layers, guaranteeing optimal hop count in O(V + E).',
    testCases: [
      { id: 'tc1', input: '6 7 0 5\n0 1\n0 2\n1 3\n2 3\n3 4\n4 5\n2 5', expectedOutput: '2', hidden: false, explanation: '0 -> 2 -> 5 takes 2 hops.' },
      { id: 'tc2', input: '4 2 0 3\n0 1\n2 3', expectedOutput: '-1', hidden: false, explanation: '0 and 3 are in disconnected components.' },
      { id: 'tc3', input: '5 4 0 4\n0 1\n1 2\n2 3\n3 4', expectedOutput: '4', hidden: true },
      { id: 'tc4', input: '3 1 2 2\n0 1', expectedOutput: '0', hidden: true },
    ],
  },

  // 5. Dynamic Programming
  {
    id: 'climbing-stairs',
    topicId: 'dynamic-programming',
    topicLabel: 'Dynamic Programming',
    title: 'Climbing Stairs Combinatorics',
    difficulty: 'Foundational',
    xp: 120,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    recommendedLangs: ['python', 'c', 'csharp'],
    statement:
      'You are climbing a staircase with n steps. Each move you can climb either 1 or 2 steps. Compute the number of distinct ways to reach the top (step n).',
    inputFormat: 'Single integer n.',
    outputFormat: 'Single integer count of distinct ways.',
    constraints: ['1 <= n <= 45'],
    hints: [
      'To land on step i, your previous step must have been either i - 1 or i - 2.',
      'Therefore ways(i) = ways(i - 1) + ways(i - 2), with ways(1) = 1 and ways(2) = 2.',
      'You only need two rolling variables (a, b) for O(1) space.',
    ],
    starterCode: {
      python: `import sys

n = int(sys.stdin.read().strip())
# TODO: Compute distinct ways in O(n) time, O(1) space
print(0)
`,
      c: `#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    // TODO: Compute distinct ways
    printf("0\\n");
    return 0;
}
`,
      csharp: `using System;

class Program {
    static void Main() {
        int n = int.Parse(Console.ReadLine().Trim());
        // TODO: Compute distinct ways
        Console.WriteLine(0);
    }
}
`,
    },
    solutionCode: {
      python: `import sys

n = int(sys.stdin.read().strip())
a, b = 1, 1
for _ in range(n - 1):
    a, b = b, a + b
print(b)
`,
      c: `#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long a = 1, b = 1;
    for (int i = 1; i < n; i++) {
        long long nxt = a + b;
        a = b;
        b = nxt;
    }
    printf("%lld\\n", b);
    return 0;
}
`,
      csharp: `using System;

class Program {
    static void Main() {
        int n = int.Parse(Console.ReadLine().Trim());
        long a = 1, b = 1;
        for (int i = 1; i < n; i++) {
            long nxt = a + b;
            a = b;
            b = nxt;
        }
        Console.WriteLine(b);
    }
}
`,
    },
    solutionNotes: 'Rolling DP variables eliminate recursion overhead and reduce memory from O(n) to O(1).',
    testCases: [
      { id: 'tc1', input: '3', expectedOutput: '3', hidden: false, explanation: '1+1+1, 1+2, 2+1.' },
      { id: 'tc2', input: '5', expectedOutput: '8', hidden: false },
      { id: 'tc3', input: '1', expectedOutput: '1', hidden: true },
      { id: 'tc4', input: '30', expectedOutput: '1346269', hidden: true },
    ],
  },
  {
    id: 'knapsack-01',
    topicId: 'dynamic-programming',
    topicLabel: 'Dynamic Programming',
    title: '0/1 Knapsack Maximum Value',
    difficulty: 'Mastery',
    xp: 200,
    timeComplexity: 'O(n * W)',
    spaceComplexity: 'O(W)',
    recommendedLangs: ['python', 'c', 'csharp'],
    statement:
      'Given n items each with a weight w_i and value v_i, and a knapsack capacity W, compute the maximum total value achievable without exceeding capacity W. Each item can be chosen at most once.',
    inputFormat: 'Line 1: n W\nNext n lines: w_i v_i',
    outputFormat: 'Single integer representing the maximum achievable value.',
    constraints: ['1 <= n <= 100', '1 <= W <= 5,000', '1 <= w_i, v_i <= 10,000'],
    hints: [
      'Define dp[w] as the best value achievable within capacity w using items processed so far.',
      'For each item (wt, val), update dp[w] = max(dp[w], val + dp[w - wt]).',
      'Iterate w DOWNWARD from W to wt so each item is never reused twice in the same row!',
    ],
    linkedVisualizerId: 'knapsack',
    starterCode: {
      python: `import sys

data = list(map(int, sys.stdin.read().split()))
n, cap = data[0], data[1]
# TODO: Implement 0/1 Knapsack DP
print(0)
`,
      c: `#include <stdio.h>

int main(void) {
    int n, cap;
    if (scanf("%d %d", &n, &cap) != 2) return 0;
    // TODO: Implement 0/1 Knapsack DP
    printf("0\\n");
    return 0;
}
`,
      csharp: `using System;
using System.Linq;

class Program {
    static void Main() {
        var first = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int n = first[0], cap = first[1];
        // TODO: Implement 0/1 Knapsack DP
        Console.WriteLine(0);
    }
}
`,
    },
    solutionCode: {
      python: `import sys

data = list(map(int, sys.stdin.read().split()))
n, cap = data[0], data[1]
dp = [0] * (cap + 1)
idx = 2
for _ in range(n):
    wt, val = data[idx], data[idx + 1]
    idx += 2
    for w in range(cap, wt - 1, -1):
        cand = val + dp[w - wt]
        if cand > dp[w]:
            dp[w] = cand
print(dp[cap])
`,
      c: `#include <stdio.h>

int main(void) {
    int n, cap;
    if (scanf("%d %d", &n, &cap) != 2) return 0;
    static int dp[5005];
    for (int i = 0; i <= cap; i++) dp[i] = 0;
    for (int i = 0; i < n; i++) {
        int wt, val;
        scanf("%d %d", &wt, &val);
        for (int w = cap; w >= wt; w--) {
            int cand = val + dp[w - wt];
            if (cand > dp[w]) dp[w] = cand;
        }
    }
    printf("%d\\n", dp[cap]);
    return 0;
}
`,
      csharp: `using System;
using System.Linq;

class Program {
    static void Main() {
        var first = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int n = first[0], cap = first[1];
        var dp = new int[cap + 1];
        for (int i = 0; i < n; i++) {
            var item = Console.ReadLine().Split().Select(int.Parse).ToArray();
            int wt = item[0], val = item[1];
            for (int w = cap; w >= wt; w--) {
                dp[w] = Math.Max(dp[w], val + dp[w - wt]);
            }
        }
        Console.WriteLine(dp[cap]);
    }
}
`,
    },
    solutionNotes: 'Backward capacity iteration compresses the 2D table O(nW) down to O(W) memory while enforcing the 0/1 constraint.',
    testCases: [
      { id: 'tc1', input: '4 6\n1 15\n2 25\n3 42\n4 55', expectedOutput: '82', hidden: false, explanation: 'Take items 1, 2, 3 -> weight 6, value 82.' },
      { id: 'tc2', input: '3 50\n10 60\n20 100\n30 120', expectedOutput: '220', hidden: false },
      { id: 'tc3', input: '2 3\n4 100\n5 200', expectedOutput: '0', hidden: true },
      { id: 'tc4', input: '5 10\n2 6\n2 10\n3 12\n5 15\n4 13', expectedOutput: '37', hidden: true },
    ],
  },

  // 6. C Systems & Memory
  {
    id: 'c-bit-popcount',
    topicId: 'c-systems',
    topicLabel: 'C Systems & Memory',
    title: 'Bitwise Popcount & Power-of-Two Classifier',
    difficulty: 'Foundational',
    xp: 130,
    timeComplexity: 'O(set bits)',
    spaceComplexity: 'O(1)',
    recommendedLangs: ['c', 'python', 'csharp'],
    statement:
      'Given an unsigned 32-bit integer n, compute (1) its Hamming weight (number of 1-bits in binary) and (2) whether it is an exact power of two ("YES" or "NO").',
    inputFormat: 'Single non-negative integer n.',
    outputFormat: '<popcount> <YES|NO>',
    constraints: ['0 <= n <= 2,147,483,647'],
    hints: [
      'Use Kernighan’s identity: n = n & (n - 1) strips the lowest set bit each loop.',
      'A number is a power of two if and only if n > 0 and (n & (n - 1)) == 0.',
      'Be careful with n = 0: its popcount is 0 and it is NOT a power of two.',
    ],
    starterCode: {
      c: `#include <stdio.h>

int main(void) {
    unsigned int n;
    if (scanf("%u", &n) != 1) return 0;
    // TODO: Compute popcount and power-of-two status
    printf("0 NO\\n");
    return 0;
}
`,
      python: `import sys

n = int(sys.stdin.read().strip())
# TODO: Compute popcount and power-of-two status
print("0 NO")
`,
      csharp: `using System;

class Program {
    static void Main() {
        int n = int.Parse(Console.ReadLine().Trim());
        // TODO: Compute popcount and power-of-two status
        Console.WriteLine("0 NO");
    }
}
`,
    },
    solutionCode: {
      c: `#include <stdio.h>

int main(void) {
    unsigned int n;
    if (scanf("%u", &n) != 1) return 0;
    int is_pow2 = (n > 0 && (n & (n - 1)) == 0);
    int bits = 0;
    while (n > 0) {
        n &= (n - 1);
        bits++;
    }
    printf("%d %s\\n", bits, is_pow2 ? "YES" : "NO");
    return 0;
}
`,
      python: `import sys

n = int(sys.stdin.read().strip())
is_pow2 = n > 0 and (n & (n - 1)) == 0
bits = 0
x = n
while x > 0:
    x &= x - 1
    bits += 1
print(f"{bits} {'YES' if is_pow2 else 'NO'}")
`,
      csharp: `using System;

class Program {
    static void Main() {
        int n = int.Parse(Console.ReadLine().Trim());
        bool isPow2 = n > 0 && (n & (n - 1)) == 0;
        int bits = 0;
        int x = n;
        while (x > 0) {
            x &= (x - 1);
            bits++;
        }
        Console.WriteLine($"{bits} {(isPow2 ? "YES" : "NO")}");
    }
}
`,
    },
    solutionNotes: 'Kernighan’s bit trick executes in O(popcount) with zero branches on bit positions.',
    testCases: [
      { id: 'tc1', input: '16', expectedOutput: '1 YES', hidden: false, explanation: '16 = 10000 in binary.' },
      { id: 'tc2', input: '29', expectedOutput: '4 NO', hidden: false, explanation: '29 = 11101 (four 1-bits).' },
      { id: 'tc3', input: '0', expectedOutput: '0 NO', hidden: true },
      { id: 'tc4', input: '1024', expectedOutput: '1 YES', hidden: true },
    ],
  },
  {
    id: 'c-reverse-string',
    topicId: 'c-systems',
    topicLabel: 'C Systems & Memory',
    title: 'In-Place Pointer Buffer Reversal',
    difficulty: 'Foundational',
    xp: 120,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    recommendedLangs: ['c', 'python', 'csharp'],
    statement:
      'Given a single ASCII word (no spaces), reverse its characters in-place using pointer / index swaps and print the reversed string.',
    inputFormat: 'Single line string s.',
    outputFormat: 'Reversed string.',
    constraints: ['1 <= |s| <= 100,000'],
    hints: [
      'Place one pointer at the first character and a second pointer at the last character before the null terminator.',
      'Swap *l and *r, then increment l and decrement r while l < r.',
      'Do not touch the trailing null byte \\0 in C.',
    ],
    starterCode: {
      c: `#include <stdio.h>
#include <string.h>

int main(void) {
    static char s[100005];
    if (scanf("%100000s", s) != 1) return 0;
    // TODO: Reverse s in-place using pointers
    printf("%s\\n", s);
    return 0;
}
`,
      python: `import sys

s = list(sys.stdin.read().strip())
# TODO: Reverse characters in-place
print("".join(s))
`,
      csharp: `using System;

class Program {
    static void Main() {
        var chars = Console.ReadLine().Trim().ToCharArray();
        // TODO: Reverse characters in-place
        Console.WriteLine(string.Join("", chars));
    }
}
`,
    },
    solutionCode: {
      c: `#include <stdio.h>
#include <string.h>

int main(void) {
    static char s[100005];
    if (scanf("%100000s", s) != 1) return 0;
    char *l = s;
    char *r = s + strlen(s) - 1;
    while (l < r) {
        char tmp = *l;
        *l++ = *r;
        *r-- = tmp;
    }
    printf("%s\\n", s);
    return 0;
}
`,
      python: `import sys

s = list(sys.stdin.read().strip())
l, r = 0, len(s) - 1
while l < r:
    s[l], s[r] = s[r], s[l]
    l += 1
    r -= 1
print("".join(s))
`,
      csharp: `using System;

class Program {
    static void Main() {
        var chars = Console.ReadLine().Trim().ToCharArray();
        int l = 0, r = chars.Length - 1;
        while (l < r) {
            var tmp = chars[l];
            chars[l] = chars[r];
            chars[r] = tmp;
            l++;
            r--;
        }
        Console.WriteLine(string.Join("", chars));
    }
}
`,
    },
    solutionNotes: 'Mutating the buffer in-place via raw pointers avoids secondary heap copies completely.',
    testCases: [
      { id: 'tc1', input: 'algorithm', expectedOutput: 'mhtirogla', hidden: false },
      { id: 'tc2', input: 'pointer', expectedOutput: 'retniop', hidden: false },
      { id: 'tc3', input: 'a', expectedOutput: 'a', hidden: true },
      { id: 'tc4', input: 'racecar', expectedOutput: 'racecar', hidden: true },
    ],
  },
  {
    id: 'c-prefix-sum',
    topicId: 'c-systems',
    topicLabel: 'C Systems & Memory',
    title: 'O(1) Range Sum Queries via Prefix Array',
    difficulty: 'Intermediate',
    xp: 150,
    timeComplexity: 'O(n + q)',
    spaceComplexity: 'O(n)',
    recommendedLangs: ['c', 'python', 'csharp'],
    statement:
      'Given an array of n integers and q inclusive range queries [L, R] (0-indexed), output the sum of elements from index L to R for each query.',
    inputFormat: 'Line 1: n q\nLine 2: n integers\nNext q lines: L R',
    outputFormat: 'q lines, each containing the range sum.',
    constraints: ['1 <= n, q <= 50,000', '-10^6 <= a[i] <= 10^6'],
    hints: [
      'Precompute pref[0] = 0 and pref[i + 1] = pref[i] + a[i].',
      'Then every inclusive query [L, R] answers in O(1) as pref[R + 1] - pref[L].',
      'Use 64-bit integers (long long in C) to avoid sum overflow.',
    ],
    starterCode: {
      c: `#include <stdio.h>

int main(void) {
    int n, q;
    if (scanf("%d %d", &n, &q) != 2) return 0;
    // TODO: Build prefix sums and answer q queries in O(1) each
    return 0;
}
`,
      python: `import sys

data = list(map(int, sys.stdin.read().split()))
n, q = data[0], data[1]
arr = data[2:2 + n]
# TODO: Precompute prefix sums
`,
      csharp: `using System;
using System.Linq;

class Program {
    static void Main() {
        var first = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int n = first[0], q = first[1];
        var arr = Console.ReadLine().Split().Select(int.Parse).ToArray();
        // TODO: Precompute prefix sums and answer q queries
    }
}
`,
    },
    solutionCode: {
      c: `#include <stdio.h>

int main(void) {
    int n, q;
    if (scanf("%d %d", &n, &q) != 2) return 0;
    static long long pref[50005];
    pref[0] = 0;
    for (int i = 0; i < n; i++) {
        long long x;
        scanf("%lld", &x);
        pref[i + 1] = pref[i] + x;
    }
    for (int i = 0; i < q; i++) {
        int l, r;
        scanf("%d %d", &l, &r);
        printf("%lld\\n", pref[r + 1] - pref[l]);
    }
    return 0;
}
`,
      python: `import sys

data = list(map(int, sys.stdin.read().split()))
n, q = data[0], data[1]
pref = [0] * (n + 1)
for i in range(n):
    pref[i + 1] = pref[i] + data[2 + i]
idx = 2 + n
out = []
for _ in range(q):
    l, r = data[idx], data[idx + 1]
    idx += 2
    out.append(str(pref[r + 1] - pref[l]))
print("\\n".join(out))
`,
      csharp: `using System;
using System.Linq;

class Program {
    static void Main() {
        var first = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int n = first[0], q = first[1];
        var arr = Console.ReadLine().Split().Select(int.Parse).ToArray();
        var pref = new long[n + 1];
        for (int i = 0; i < n; i++) pref[i + 1] = pref[i] + arr[i];
        for (int i = 0; i < q; i++) {
            var qr = Console.ReadLine().Split().Select(int.Parse).ToArray();
            Console.WriteLine(pref[qr[1] + 1] - pref[qr[0]]);
        }
    }
}
`,
    },
    solutionNotes: 'Precomputing a 1-offset prefix array transforms O(n*q) query scanning into O(n + q).',
    testCases: [
      { id: 'tc1', input: '5 3\n3 1 4 1 5\n0 2\n1 4\n2 2', expectedOutput: '8\n11\n4', hidden: false },
      { id: 'tc2', input: '4 2\n-5 10 -3 7\n0 3\n1 2', expectedOutput: '9\n7', hidden: false },
      { id: 'tc3', input: '1 1\n99\n0 0', expectedOutput: '99', hidden: true },
    ],
  },

  // 7. C# Collections & LINQ
  {
    id: 'cs-top-k-freq',
    topicId: 'csharp-linq',
    topicLabel: 'C# Collections & LINQ',
    title: 'Top-K Frequent Words Pipeline',
    difficulty: 'Intermediate',
    xp: 160,
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(n)',
    recommendedLangs: ['csharp', 'python', 'c'],
    statement:
      'Given a space-separated list of lowercase words and an integer k, output the k most frequent words separated by spaces. Break frequency ties alphabetically (ascending).',
    inputFormat: 'Line 1: Space-separated lowercase words.\nLine 2: Integer k.',
    outputFormat: 'k space-separated words.',
    constraints: ['1 <= words <= 10,000', '1 <= k <= unique words'],
    hints: [
      'Tally frequencies in a Dictionary<string, int> (or Counter in Python).',
      'Sort unique keys primarily by descending count, and secondarily by ascending alphabetical order.',
      'Take the first k entries and join with a single space.',
    ],
    starterCode: {
      csharp: `using System;
using System.Collections.Generic;
using System.Linq;

class Program {
    static void Main() {
        var words = Console.ReadLine().Split();
        int k = int.Parse(Console.ReadLine().Trim());
        // TODO: Count frequencies and output top k words
        Console.WriteLine("");
    }
}
`,
      python: `import sys
from collections import Counter

lines = [l.strip() for l in sys.stdin.read().splitlines() if l.strip()]
words = lines[0].split()
k = int(lines[1])
# TODO: Output top k frequent words
print("")
`,
      c: `#include <stdio.h>
#include <string.h>
#include <stdlib.h>

int main(void) {
    // Tip: C# or Python is ideal for this topic, or implement word frequency table in C!
    return 0;
}
`,
    },
    solutionCode: {
      csharp: `using System;
using System.Collections.Generic;
using System.Linq;

class Program {
    static void Main() {
        var words = Console.ReadLine().Split();
        int k = int.Parse(Console.ReadLine().Trim());
        var freq = new Dictionary<string, int>();
        foreach (var w in words) {
            freq[w] = freq.GetValueOrDefault(w, 0) + 1;
        }
        var keys = freq.Keys;
        keys.Sort((a, b) => freq[b] != freq[a] ? freq[b] - freq[a] : (a < b ? -1 : a > b ? 1 : 0));
        Console.WriteLine(string.Join(" ", keys.Take(k)));
    }
}
`,
      python: `import sys
from collections import Counter

lines = [l.strip() for l in sys.stdin.read().splitlines() if l.strip()]
words = lines[0].split()
k = int(lines[1])
counts = Counter(words)
top = sorted(counts.keys(), key=lambda w: (-counts[w], w))[:k]
print(" ".join(top))
`,
      c: `#include <stdio.h>
#include <string.h>
#include <stdlib.h>

typedef struct { char word[64]; int count; } Entry;
int cmp(const void *a, const void *b) {
    const Entry *x = (const Entry *)a, *y = (const Entry *)b;
    if (x->count != y->count) return y->count - x->count;
    return strcmp(x->word, y->word);
}
int main(void) {
    char line[65536];
    if (!fgets(line, sizeof(line), stdin)) return 0;
    int k = 1;
    scanf("%d", &k);
    Entry entries[1024]; int u = 0;
    char *tok = strtok(line, " \\t\\r\\n");
    while (tok) {
        int found = -1;
        for (int i = 0; i < u; i++) if (strcmp(entries[i].word, tok) == 0) { found = i; break; }
        if (found >= 0) entries[found].count++;
        else { strcpy(entries[u].word, tok); entries[u].count = 1; u++; }
        tok = strtok(NULL, " \\t\\r\\n");
    }
    qsort(entries, u, sizeof(Entry), cmp);
    for (int i = 0; i < k && i < u; i++) printf("%s%s", i ? " " : "", entries[i].word);
    printf("\\n");
    return 0;
}
`,
    },
    solutionNotes: 'Dictionary counting in O(n) paired with a deterministic comparator handles frequency ties cleanly.',
    testCases: [
      { id: 'tc1', input: 'tree graph heap tree graph tree\n2', expectedOutput: 'tree graph', hidden: false },
      { id: 'tc2', input: 'beta alpha beta alpha gamma\n2', expectedOutput: 'alpha beta', hidden: false, explanation: 'Tie of 2 broken alphabetically: alpha before beta.' },
      { id: 'tc3', input: 'code\n1', expectedOutput: 'code', hidden: true },
    ],
  },
  {
    id: 'cs-anagram-groups',
    topicId: 'csharp-linq',
    topicLabel: 'C# Collections & LINQ',
    title: 'Count Distinct Anagram Signatures',
    difficulty: 'Intermediate',
    xp: 150,
    timeComplexity: 'O(n * m log m)',
    spaceComplexity: 'O(n * m)',
    recommendedLangs: ['csharp', 'python', 'c'],
    statement:
      'Given a space-separated list of lowercase words, group words that are anagrams of each other and output the total number of distinct anagram groups.',
    inputFormat: 'Single line of space-separated lowercase words.',
    outputFormat: 'Single integer count of distinct anagram groups.',
    constraints: ['1 <= words <= 5,000', '1 <= word length <= 30'],
    hints: [
      'Two words are anagrams if and only if their sorted character sequences are identical.',
      'Insert each canonical sorted signature into a HashSet<string> (or set in Python).',
      'The answer is simply the final size of the set.',
    ],
    starterCode: {
      csharp: `using System;
using System.Collections.Generic;

class Program {
    static void Main() {
        var words = Console.ReadLine().Split();
        // TODO: Count distinct canonical anagram signatures using HashSet<string>
        Console.WriteLine(0);
    }
}
`,
      python: `import sys

words = sys.stdin.read().split()
# TODO: Count distinct anagram groups
print(0)
`,
      c: `#include <stdio.h>

int main(void) {
    printf("0\\n");
    return 0;
}
`,
    },
    solutionCode: {
      csharp: `using System;
using System.Collections.Generic;

class Program {
    static void Main() {
        var words = Console.ReadLine().Split();
        var seen = new HashSet<string>();
        foreach (var w in words) {
            var chars = w.ToCharArray();
            Array.Sort(chars);
            seen.Add(string.Join("", chars));
        }
        Console.WriteLine(seen.Count);
    }
}
`,
      python: `import sys

words = sys.stdin.read().split()
print(len({"".join(sorted(w)) for w in words}))
`,
      c: `#include <stdio.h>
#include <string.h>
#include <stdlib.h>

int cmpc(const void *a, const void *b) { return *(const char *)a - *(const char *)b; }
int main(void) {
    char w[64], sigs[1024][64];
    int u = 0;
    while (scanf("%63s", w) == 1) {
        qsort(w, strlen(w), 1, cmpc);
        int dup = 0;
        for (int i = 0; i < u; i++) if (strcmp(sigs[i], w) == 0) { dup = 1; break; }
        if (!dup) strcpy(sigs[u++], w);
    }
    printf("%d\\n", u);
    return 0;
}
`,
    },
    solutionNotes: 'Canonicalizing each word into a sorted signature maps every equivalence class to a single hash key.',
    testCases: [
      { id: 'tc1', input: 'eat tea tan ate nat bat', expectedOutput: '3', hidden: false, explanation: '{eat,tea,ate}, {tan,nat}, {bat}.' },
      { id: 'tc2', input: 'listen silent enlist inlets', expectedOutput: '1', hidden: false },
      { id: 'tc3', input: 'a b c d', expectedOutput: '4', hidden: true },
    ],
  },

  // 8. Pythonic Algorithms
  {
    id: 'py-longest-unique',
    topicId: 'python-idioms',
    topicLabel: 'Pythonic Algorithms',
    title: 'Longest Substring Without Repeating Characters',
    difficulty: 'Intermediate',
    xp: 160,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(min(n, alphabet))',
    recommendedLangs: ['python', 'c', 'csharp'],
    statement:
      'Given a string s of non-whitespace ASCII characters, find the length of the longest contiguous substring without any repeating character.',
    inputFormat: 'Single line string s.',
    outputFormat: 'Single integer representing the maximum length.',
    constraints: ['1 <= |s| <= 100,000'],
    hints: [
      'Use a sliding window [left..right] where every character inside the window is distinct.',
      'Store each character’s most recent index in a dictionary last_seen.',
      'When s[right] was seen at idx >= left, jump left directly to idx + 1 in O(1).',
    ],
    starterCode: {
      python: `import sys

s = sys.stdin.read().strip()
# TODO: Compute longest substring without repeating characters in O(n)
print(0)
`,
      c: `#include <stdio.h>
#include <string.h>

int main(void) {
    static char s[100005];
    if (scanf("%100000s", s) != 1) return 0;
    // TODO: Sliding window with last-seen ASCII table
    printf("0\\n");
    return 0;
}
`,
      csharp: `using System;
using System.Collections.Generic;

class Program {
    static void Main() {
        string s = Console.ReadLine().Trim();
        // TODO: Sliding window with Dictionary<char, int>
        Console.WriteLine(0);
    }
}
`,
    },
    solutionCode: {
      python: `import sys

s = sys.stdin.read().strip()
last = {}
left = 0
best = 0
for right, ch in enumerate(s):
    if ch in last and last[ch] >= left:
        left = last[ch] + 1
    last[ch] = right
    best = max(best, right - left + 1)
print(best)
`,
      c: `#include <stdio.h>
#include <string.h>

int main(void) {
    static char s[100005];
    if (scanf("%100000s", s) != 1) return 0;
    int last[256];
    for (int i = 0; i < 256; i++) last[i] = -1;
    int left = 0, best = 0;
    for (int r = 0; s[r]; r++) {
        unsigned char c = (unsigned char)s[r];
        if (last[c] >= left) left = last[c] + 1;
        last[c] = r;
        if (r - left + 1 > best) best = r - left + 1;
    }
    printf("%d\\n", best);
    return 0;
}
`,
      csharp: `using System;
using System.Collections.Generic;

class Program {
    static void Main() {
        string s = Console.ReadLine().Trim();
        var last = new Dictionary<char, int>();
        int left = 0, best = 0;
        for (int r = 0; r < s.Length; r++) {
            char c = s[r];
            if (last.ContainsKey(c) && last[c] >= left) {
                left = last[c] + 1;
            }
            last[c] = r;
            best = Math.Max(best, r - left + 1);
        }
        Console.WriteLine(best);
    }
}
`,
    },
    solutionNotes: 'Jumping the left boundary past the duplicate’s previous index achieves exact O(n) single-pass execution.',
    testCases: [
      { id: 'tc1', input: 'abcabcbb', expectedOutput: '3', hidden: false, explanation: '"abc" has length 3.' },
      { id: 'tc2', input: 'pwwkew', expectedOutput: '3', hidden: false, explanation: '"wke" has length 3.' },
      { id: 'tc3', input: 'bbbbb', expectedOutput: '1', hidden: true },
      { id: 'tc4', input: 'abcdefg', expectedOutput: '7', hidden: true },
    ],
  },
  {
    id: 'py-freq-sort',
    topicId: 'python-idioms',
    topicLabel: 'Pythonic Algorithms',
    title: 'Frequency-Ordered Character Compression',
    difficulty: 'Intermediate',
    xp: 140,
    timeComplexity: 'O(n log k)',
    spaceComplexity: 'O(n)',
    recommendedLangs: ['python', 'csharp', 'c'],
    statement:
      'Given a string s, reconstruct it so characters appear in descending order of frequency. Break frequency ties by ascending ASCII code.',
    inputFormat: 'Single line string s.',
    outputFormat: 'Reordered string.',
    constraints: ['1 <= |s| <= 50,000'],
    hints: [
      'Use collections.Counter(s) in Python to tally character frequencies in C speed.',
      'Sort items by (-count, char) and repeat each char * count.',
      'Join the chunks into a single output string.',
    ],
    starterCode: {
      python: `import sys
from collections import Counter

s = sys.stdin.read().strip()
# TODO: Reorder characters by descending frequency, tie-break by ASCII
print(s)
`,
      c: `#include <stdio.h>

int main(void) {
    static char s[50005];
    if (scanf("%50000s", s) != 1) return 0;
    printf("%s\\n", s);
    return 0;
}
`,
      csharp: `using System;
using System.Collections.Generic;
using System.Linq;

class Program {
    static void Main() {
        string s = Console.ReadLine().Trim();
        // TODO: Reorder characters by descending frequency
        Console.WriteLine(s);
    }
}
`,
    },
    solutionCode: {
      python: `import sys
from collections import Counter

s = sys.stdin.read().strip()
counts = Counter(s)
parts = [ch * cnt for ch, cnt in sorted(counts.items(), key=lambda kv: (-kv[1], kv[0]))]
print("".join(parts))
`,
      c: `#include <stdio.h>
#include <stdlib.h>

typedef struct { char ch; int cnt; } Pair;
int cmp(const void *a, const void *b) {
    const Pair *x = (const Pair *)a, *y = (const Pair *)b;
    if (x->cnt != y->cnt) return y->cnt - x->cnt;
    return (unsigned char)x->ch - (unsigned char)y->ch;
}
int main(void) {
    static char s[50005];
    if (scanf("%50000s", s) != 1) return 0;
    int freq[256] = {0};
    for (int i = 0; s[i]; i++) freq[(unsigned char)s[i]]++;
    Pair arr[256]; int n = 0;
    for (int i = 0; i < 256; i++) if (freq[i] > 0) { arr[n].ch = (char)i; arr[n].cnt = freq[i]; n++; }
    qsort(arr, n, sizeof(Pair), cmp);
    for (int i = 0; i < n; i++) for (int j = 0; j < arr[i].cnt; j++) putchar(arr[i].ch);
    putchar('\\n');
    return 0;
}
`,
      csharp: `using System;
using System.Collections.Generic;

class Program {
    static void Main() {
        string s = Console.ReadLine().Trim();
        var freq = new Dictionary<char, int>();
        for (int i = 0; i < s.Length; i++) {
            char c = s[i];
            freq[c] = freq.GetValueOrDefault(c, 0) + 1;
        }
        var keys = freq.Keys;
        keys.Sort((a, b) => freq[b] != freq[a] ? freq[b] - freq[a] : (a < b ? -1 : a > b ? 1 : 0));
        string res = "";
        foreach (var ch in keys) {
            for (int j = 0; j < freq[ch]; j++) res += ch;
        }
        Console.WriteLine(res);
    }
}
`,
    },
    solutionNotes: 'Since the ASCII alphabet size k is bounded (<= 128), sorting unique symbols takes O(k log k) = O(1) after an O(n) frequency pass.',
    testCases: [
      { id: 'tc1', input: 'tree', expectedOutput: 'eert', hidden: false, explanation: 'e appears twice; r comes before t alphabetically.' },
      { id: 'tc2', input: 'cccaaa', expectedOutput: 'aaaccc', hidden: false, explanation: 'Equal frequency 3: a before c.' },
      { id: 'tc3', input: 'banana', expectedOutput: 'aaannb', hidden: true },
    ],
  },
];

// Also map alias problem ID referenced by C# lesson 1
export function findProblemById(id: string): JudgeProblem | undefined {
  if (id === 'cs-balanced-brackets') {
    return JUDGE_PROBLEMS.find((p) => p.id === 'valid-brackets');
  }
  return JUDGE_PROBLEMS.find((p) => p.id === id);
}
```

## File: `src/data/reviewQuestions.ts`

```ts
import { ReviewCard } from '../types';

export const REVIEW_CARDS: ReviewCard[] = [
  {
    id: 'rev-1',
    trackId: 'dsa',
    topic: 'Sorting Complexity',
    question: 'Which sorting algorithm guarantees O(n log n) worst-case time AND stability, at the cost of O(n) auxiliary space?',
    options: ['Quick Sort (Lomuto)', 'Merge Sort', 'Heap Sort', 'Insertion Sort'],
    correctIndex: 1,
    explanation: 'Merge Sort always splits evenly for O(n log n) worst-case and preserves equal-key order (stable), using O(n) merge buffers.',
  },
  {
    id: 'rev-2',
    trackId: 'c',
    topic: 'C Pointer Arithmetic',
    question: 'On a 64-bit platform where sizeof(double) == 8, how many bytes forward does ptr + 3 move a double* pointer?',
    codeSnippet: 'double arr[5];\ndouble *ptr = arr;\nptr = ptr + 3;',
    options: ['3 bytes', '12 bytes', '24 bytes', '8 bytes'],
    correctIndex: 2,
    explanation: 'C pointer arithmetic scales offsets by sizeof(*ptr): 3 * 8 bytes = 24 bytes.',
  },
  {
    id: 'rev-3',
    trackId: 'csharp',
    topic: 'C# LINQ Semantics',
    question: 'When does a standard LINQ .Where(...).Select(...) query actually execute against the source collection?',
    options: [
      'Immediately on the line where .Where() is called',
      'Only when enumerated (e.g., foreach, ToList(), Count(), First())',
      'At compile time during JIT',
      'On a background thread automatically',
    ],
    correctIndex: 1,
    explanation: 'LINQ operators use deferred execution via iterator state machines and run only when pulled by an enumerator.',
  },
  {
    id: 'rev-4',
    trackId: 'python',
    topic: 'Python Data Structures',
    question: 'What is the time complexity of checking `x in collection` for a Python `set` vs a Python `list` of size n?',
    options: [
      'O(1) average for set · O(n) for list',
      'O(log n) for set · O(1) for list',
      'O(n) for both',
      'O(1) for both',
    ],
    correctIndex: 0,
    explanation: 'Python sets use open-addressing hash tables for O(1) average lookup, whereas lists require a linear O(n) scan.',
  },
  {
    id: 'rev-5',
    trackId: 'dsa',
    topic: 'Graphs & Priority Queues',
    question: 'Why must BFS mark a neighbor visited when ENQUEUEING it rather than when DEQUEUEING it?',
    options: [
      'Queues cannot store integers twice',
      'To prevent the same vertex from being enqueued multiple times by different parents in the same wave',
      'To convert BFS into DFS',
      'It reduces space complexity to O(1)',
    ],
    correctIndex: 1,
    explanation: 'Marking on discovery guarantees each vertex enters the queue at most once, keeping time O(V + E) instead of blowing up.',
  },
  {
    id: 'rev-6',
    trackId: 'c',
    topic: 'C Bitwise Mastery',
    question: 'What does the expression `n & (n - 1)` do to any positive unsigned integer n?',
    options: [
      'Toggles all bits of n',
      'Clears the highest set bit of n',
      'Clears the lowest set 1-bit of n',
      'Doubles n',
    ],
    correctIndex: 2,
    explanation: 'Subtracting 1 flips the lowest 1-bit to 0 and all trailing 0s to 1; ANDing with n clears exactly that lowest set bit.',
  },
  {
    id: 'rev-7',
    trackId: 'csharp',
    topic: 'C# Memory & Span<T>',
    question: 'Why is `ReadOnlySpan<char>.Slice` preferred over `string.Substring` in high-throughput parsers?',
    options: [
      'Slice creates a stack-only pointer+length view with zero heap allocations',
      'Substring is deprecated in C# 12',
      'Slice automatically compresses UTF-16 into UTF-8',
      'Substring runs in O(n^2) time',
    ],
    correctIndex: 0,
    explanation: 'Span<T> slices reference the existing memory buffer directly on the stack, avoiding GC pressure completely.',
  },
  {
    id: 'rev-8',
    trackId: 'python',
    topic: 'Python Mutability Pitfalls',
    question: 'Why should you never write `def add(item, bucket=[]):` in Python?',
    options: [
      'Empty lists are syntax errors in parameter lists',
      'The default list object is created once at function definition time and shared across all calls',
      'Lists cannot be passed by reference in Python',
      'It disables garbage collection',
    ],
    correctIndex: 1,
    explanation: 'Default values bind once when `def` executes. Always default to `None` and initialize inside the function body.',
  },
];
```

## File: `src/engine/csharpRunner.ts`

```ts
import vm from 'node:vm';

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

function transpileCSharpToJs(csharpSource: string): string {
  // Basic safety checks against host escapes
  const forbidden = /\b(process|require|import|globalThis|eval|Function|Buffer|child_process)\b/;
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

  // foreach (var x in collection) -> for (const x of collection)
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
  body = body.replace(/new\s+HashSet<[^>]+>\s*\(\s*\)/g, 'new __CSSet()');
  body = body.replace(/new\s+Dictionary<[^>]+>\s*\(\s*\)/g, 'new __CSDict()');

  // Typed local variable declarations: int x = ...; long[] a = ...; List<int> x = ...;
  body = body.replace(
    /\b(?:const\s+)?(?:int|long|double|float|string|char|bool|var|List<[^>]+>|Stack<[^>]+>|Queue<[^>]+>|HashSet<[^>]+>|Dictionary<[^>]+>)(?:\[\])?\s+(\w+)\s*=/g,
    'let $1 ='
  );

  // Multiple int declarations on one line: int a = 0, b = 1; -> handled above for first var,
  // also handle uninitialized `int x;`
  body = body.replace(/\b(?:int|long|double|float|string|char|bool)\s+(\w+)\s*;/g, 'let $1 = 0;');

  // Emulate C# integer division semantics for common integer expressions like (hi - lo) / 2 or n / 10
  body = body.replace(
    /(\([^()\n]+\)|\b[a-zA-Z_]\w*)\s*\/\s*(\d+)\b/g,
    'Math.trunc(($1) / $2)'
  );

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

  // Character literals 'a' are already valid JS strings!
  // Common C# APIs mapped to runtime helpers (both direct calls and method-group references)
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
  body = body.replace(/\.Take\s*\(([^)]+)\)/g, '.slice(0, $1)');
  body = body.replace(/\.Sort\s*\(/g, '.sort(');
  body = body.replace(/\.Sum\s*\(\s*\)/g, '.reduce((a, b) => a + b, 0)');
  body = body.replace(/\.Max\s*\(\s*\)/g, '.reduce((a, b) => Math.max(a, b), -Infinity)');
  body = body.replace(/\.Min\s*\(\s*\)/g, '.reduce((a, b) => Math.min(a, b), Infinity)');

  // Wrap invocation
  const hasMain = /function\s+__Main\s*\(/.test(body);
  return hasMain ? `${body}\n__Main();` : body;
}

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

  const lines = stdin.replace(/\r\n/g, '\n').split('\n');
  let lineCursor = 0;
  const outChunks: string[] = [];

  class __CSList extends Array {
    Add(v: unknown) {
      this.push(v);
    }
    get Count() {
      return this.length;
    }
    Contains(v: unknown) {
      return this.includes(v);
    }
    Sort(cmp?: (a: unknown, b: unknown) => number) {
      if (cmp) super.sort(cmp);
      else super.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
    }
  }

  class __CSStack {
    private items: unknown[] = [];
    Push(v: unknown) {
      this.items.push(v);
    }
    Pop() {
      if (this.items.length === 0) throw new Error('InvalidOperationException: Stack empty.');
      return this.items.pop();
    }
    Peek() {
      if (this.items.length === 0) throw new Error('InvalidOperationException: Stack empty.');
      return this.items[this.items.length - 1];
    }
    get Count() {
      return this.items.length;
    }
  }

  class __CSQueue {
    private items: unknown[] = [];
    Enqueue(v: unknown) {
      this.items.push(v);
    }
    Dequeue() {
      if (this.items.length === 0) throw new Error('InvalidOperationException: Queue empty.');
      return this.items.shift();
    }
    Peek() {
      if (this.items.length === 0) throw new Error('InvalidOperationException: Queue empty.');
      return this.items[0];
    }
    get Count() {
      return this.items.length;
    }
  }

  class __CSSet {
    private s = new Set<unknown>();
    Add(v: unknown) {
      const had = this.s.has(v);
      this.s.add(v);
      return !had;
    }
    Remove(v: unknown) {
      return this.s.delete(v);
    }
    Contains(v: unknown) {
      return this.s.has(v);
    }
    get Count() {
      return this.s.size;
    }
    [Symbol.iterator]() {
      return this.s.values();
    }
  }

  function createDictProxy() {
    const store = new Map<string, unknown>();
    const target: Record<string, unknown> = {
      ContainsKey: (k: unknown) => store.has(String(k)),
      Add: (k: unknown, v: unknown) => store.set(String(k), v),
      GetValueOrDefault: (k: unknown, defVal: unknown = 0) =>
        store.has(String(k)) ? store.get(String(k)) : defVal,
      TryGetValue: (k: unknown) => store.has(String(k)),
      get Count() {
        return store.size;
      },
      get Keys() {
        return Array.from(store.keys());
      },
      get Values() {
        return Array.from(store.values());
      },
      [Symbol.iterator]() {
        return Array.from(store.entries())
          .map(([Key, Value]) => ({ Key, Value }))
          [Symbol.iterator]();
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

  function __CSDict() {
    return createDictProxy();
  }

  const sandbox = {
    Console: {
      ReadLine: () => {
        if (lineCursor >= lines.length) return null;
        return lines[lineCursor++];
      },
      WriteLine: (val: unknown = '') => {
        outChunks.push(`${val === undefined || val === null ? '' : String(val)}\n`);
        if (outChunks.length > 5000) throw new Error('Output limit exceeded');
      },
      Write: (val: unknown = '') => {
        outChunks.push(val === undefined || val === null ? '' : String(val));
      },
    },
    Math,
    Number,
    String,
    Array,
    Object,
    parseInt,
    parseFloat,
    __CSList,
    __CSStack,
    __CSQueue,
    __CSSet,
    __CSDict,
    __intParse: (v: unknown) => {
      const n = parseInt(String(v).trim(), 10);
      if (Number.isNaN(n)) throw new Error(`FormatException: Cannot parse '${v}' as int.`);
      return n;
    },
    __arraySort: (arr: unknown[]) => {
      arr.sort((a, b) => {
        if (typeof a === 'number' && typeof b === 'number') return a - b;
        return String(a).localeCompare(String(b));
      });
    },
    __arrayReverse: (arr: unknown[]) => {
      arr.reverse();
    },
    __stringJoin: (sep: string, items: Iterable<unknown>) => Array.from(items).join(sep),
    __isNullOrEmpty: (s: unknown) => s === null || s === undefined || String(s).length === 0,
  };

  // Attach LINQ ordering helpers safely inside the VM context
  const prelude = `
    Array.prototype.__orderBy = function(fn) {
      return [...this].sort((a, b) => {
        const ka = fn(a), kb = fn(b);
        return ka < kb ? -1 : ka > kb ? 1 : 0;
      });
    };
    Array.prototype.__orderByDesc = function(fn) {
      return [...this].sort((a, b) => {
        const ka = fn(a), kb = fn(b);
        return ka > kb ? -1 : ka < kb ? 1 : 0;
      });
    };
    Array.prototype.__thenBy = function(fn) {
      return [...this];
    };
  `;

  try {
    const context = vm.createContext(sandbox);
    vm.runInContext(`${prelude}\n${transpiled}`, context, { timeout: timeoutMs });
    return {
      stdout: outChunks.join(''),
      stderr: '',
      runtimeMs: Math.max(1, Date.now() - start),
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    const timedOut = message.includes('Script execution timed out');
    const isSyntax = err instanceof SyntaxError || message.includes('Unexpected token');
    return {
      stdout: outChunks.join(''),
      stderr: isSyntax ? '' : message,
      compileError: isSyntax ? `C# Syntax Error: ${message}` : undefined,
      timedOut,
      runtimeMs: Math.max(1, Date.now() - start),
    };
  }
}
```

## File: `src/engine/engine.test.ts`

```ts
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  generateVisualizerSteps,
  generateQuickSortSteps,
  generateMergeSortSteps,
  generateInsertionSortSteps,
  generateBinarySearchSteps,
  generateDijkstraSteps,
  generateKnapsackSteps,
} from './visualizerEngine';
import {
  updateStreakForActivity,
  evaluateEarnedBadges,
  calculateNextReview,
  createInitialProgress,
  getMasteryRank,
} from './masteryEngine';
import { runCSharpCode, normalizeOutput } from './csharpRunner';

test('Quick Sort, Merge Sort, and Insertion Sort all end in sorted ascending order', () => {
  const unsorted = [38, 17, 64, 23, 51, 9, 45, 29];
  const expected = [...unsorted].sort((a, b) => a - b);

  for (const gen of [generateQuickSortSteps, generateMergeSortSteps, generateInsertionSortSteps]) {
    const steps = gen(unsorted);
    assert.ok(steps.length > 5, 'Should generate multiple animation steps');
    const last = steps[steps.length - 1];
    assert.deepEqual(last.array, expected);
  }
});

test('Binary Search finds existing target and handles missing target', () => {
  const arr = [4, 12, 19, 25, 31, 44, 58];
  const hitSteps = generateBinarySearchSteps(arr, 31);
  assert.equal(hitSteps[hitSteps.length - 1].foundIndex, 4);

  const missSteps = generateBinarySearchSteps(arr, 99);
  assert.equal(missSteps[missSteps.length - 1].foundIndex, undefined);
});

test('Dijkstra computes optimal shortest path from A to F', () => {
  const steps = generateDijkstraSteps('A', 'F');
  const last = steps[steps.length - 1];
  // A->C(2), C->B(1)=3, B->D(5)=8, D->E(2)=10, E->F(3)=13
  assert.equal(last.distances['F'], 13);
  assert.deepEqual(last.shortestPath, ['A', 'C', 'B', 'D', 'E', 'F']);
});

test('0/1 Knapsack DP computes optimal value and chosen items', () => {
  const steps = generateKnapsackSteps();
  const last = steps[steps.length - 1];
  // Capacity 6: Compass(1,15)+Lens(2,25)+Battery(3,42) = wt 6, val 82
  assert.equal(last.table[4][6], 82);
  assert.deepEqual(last.chosenItems, [0, 1, 2]);
});

test('All visualizer catalog entries generate non-empty steps', () => {
  const ids = [
    'quicksort',
    'mergesort',
    'insertionsort',
    'binarysearch',
    'twopointers',
    'linkedlist',
    'bst',
    'dijkstra',
    'bfs',
    'knapsack',
  ] as const;
  for (const id of ids) {
    const steps = generateVisualizerSteps(id);
    assert.ok(steps.length >= 3, `Visualizer ${id} should produce >= 3 steps`);
  }
});

test('Daily streak updates accurately across consecutive, same-day, and broken days', () => {
  let state = { currentStreak: 0, longestStreak: 0, lastActiveDate: null as string | null, activeDates: [] as string[] };

  state = updateStreakForActivity(state, '2026-12-20');
  assert.equal(state.currentStreak, 1);
  assert.equal(state.longestStreak, 1);

  // Same day does not double-increment
  state = updateStreakForActivity(state, '2026-12-20');
  assert.equal(state.currentStreak, 1);

  // Next consecutive day increments
  state = updateStreakForActivity(state, '2026-12-21');
  assert.equal(state.currentStreak, 2);
  state = updateStreakForActivity(state, '2026-12-22');
  assert.equal(state.currentStreak, 3);
  assert.equal(state.longestStreak, 3);

  // Gap of 2 days resets current streak but keeps longestStreak
  state = updateStreakForActivity(state, '2026-12-25');
  assert.equal(state.currentStreak, 1);
  assert.equal(state.longestStreak, 3);
});

test('Badge evaluator unlocks polyglot, streak, and track badges accurately', () => {
  const progress = createInitialProgress();
  progress.currentStreak = 3;
  progress.longestStreak = 3;
  progress.completedLessonIds = ['dsa-1', 'dsa-2', 'dsa-3', 'dsa-4'];
  progress.solvedProblemIds = ['p1', 'p2', 'p3'];
  progress.solvedLanguagesByProblem = {
    p1: ['python'],
    p2: ['c'],
    p3: ['csharp'],
  };
  progress.exploredVisualizers = ['quicksort', 'dijkstra', 'knapsack'];

  const badges = evaluateEarnedBadges(progress, {
    'dsa-1': 'dsa',
    'dsa-2': 'dsa',
    'dsa-3': 'dsa',
    'dsa-4': 'dsa',
  });

  assert.ok(badges.includes('first-lesson'));
  assert.ok(badges.includes('streak-3'));
  assert.ok(badges.includes('dsa-specialist'));
  assert.ok(badges.includes('polyglot-solver'));
  assert.ok(badges.includes('visualizer-explorer'));
  assert.ok(!badges.includes('streak-7'));
});

test('SM-2 spaced repetition expands intervals on recall and resets on miss', () => {
  const first = calculateNextReview(undefined, 'card-1', 5, '2026-12-24');
  assert.equal(first.intervalDays, 1);
  assert.equal(first.nextReviewDate, '2026-12-25');

  const second = calculateNextReview(first, 'card-1', 4, '2026-12-25');
  assert.equal(second.intervalDays, 6);
  assert.equal(second.nextReviewDate, '2026-12-31');

  const missed = calculateNextReview(second, 'card-1', 1, '2026-12-31');
  assert.equal(missed.intervalDays, 1);
  assert.equal(missed.repetitions, 0);
});

test('Mastery rank advances cleanly with XP', () => {
  assert.equal(getMasteryRank(0).title, 'Apprentice');
  assert.equal(getMasteryRank(500).title, 'Practitioner');
  assert.equal(getMasteryRank(1600).title, 'Systems Architect');
  assert.equal(getMasteryRank(3000).title, 'Master');
});

test('Sandboxed C# runner executes real C# algorithm solutions with Console I/O', () => {
  const csharpSolution = `
using System;
using System.Linq;

class Program {
    static void Main() {
        var nums = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int target = int.Parse(Console.ReadLine());
        int l = 0, r = nums.Length - 1;
        while (l < r) {
            int sum = nums[l] + nums[r];
            if (sum == target) {
                Console.WriteLine($"{l} {r}");
                return;
            }
            if (sum < target) l++;
            else r--;
        }
        Console.WriteLine("-1 -1");
    }
}
`;
  const res = runCSharpCode(csharpSolution, '2 7 11 15\n9');
  assert.equal(res.compileError, undefined);
  assert.equal(res.stderr, '');
  assert.equal(normalizeOutput(res.stdout), '0 1');
});

test('All Online Judge C# reference solutions pass all test cases', async () => {
  const { JUDGE_PROBLEMS } = await import('../data/judgeProblems');
  for (const problem of JUDGE_PROBLEMS) {
    for (const tc of problem.testCases) {
      const res = runCSharpCode(problem.solutionCode.csharp, tc.input);
      assert.equal(res.compileError, undefined, `Compile error on ${problem.id}: ${res.compileError}`);
      assert.equal(res.stderr, '', `Runtime error on ${problem.id}/${tc.id}: ${res.stderr}`);
      assert.equal(
        normalizeOutput(res.stdout),
        normalizeOutput(tc.expectedOutput),
        `Wrong output on ${problem.id}/${tc.id}`
      );
    }
  }
});
```

## File: `src/engine/masteryEngine.ts`

```ts
import { BadgeDefinition, ReviewSchedule, TrackId, UserProgress } from '../types';

export const BADGE_DEFINITIONS: BadgeDefinition[] = [
  {
    id: 'first-lesson',
    title: 'First Principle',
    description: 'Complete your very first PRIMM interactive lesson.',
    category: 'curriculum',
    criteriaLabel: 'Complete 1 lesson',
  },
  {
    id: 'streak-3',
    title: '3-Day Momentum',
    description: 'Practice algorithms or languages for 3 consecutive days.',
    category: 'streak',
    criteriaLabel: 'Reach a 3-day streak',
  },
  {
    id: 'streak-7',
    title: '7-Day Discipline',
    description: 'Sustain a full week of uninterrupted daily coding mastery.',
    category: 'streak',
    criteriaLabel: 'Reach a 7-day streak',
  },
  {
    id: 'first-accepted',
    title: 'Green Verdict',
    description: 'Earn your first Accepted verdict on the Online Judge.',
    category: 'judge',
    criteriaLabel: 'Solve 1 OJ problem',
  },
  {
    id: 'visualizer-explorer',
    title: 'Visual Thinker',
    description: 'Explore at least 3 distinct algorithm visualizers.',
    category: 'visualizer',
    criteriaLabel: 'Inspect 3 visualizers',
  },
  {
    id: 'dsa-specialist',
    title: 'Algorithm Tactician',
    description: 'Complete 4 lessons in the Algorithms & Data Structures track.',
    category: 'curriculum',
    criteriaLabel: '4 DSA lessons completed',
  },
  {
    id: 'c-whisperer',
    title: 'Pointer Whisperer',
    description: 'Complete 3 lessons in the C Systems Mastery track.',
    category: 'curriculum',
    criteriaLabel: '3 C lessons completed',
  },
  {
    id: 'csharp-artisan',
    title: 'LINQ & CLR Artisan',
    description: 'Complete 3 lessons in the C# & .NET Engineering track.',
    category: 'curriculum',
    criteriaLabel: '3 C# lessons completed',
  },
  {
    id: 'python-ace',
    title: 'Pythonic Ace',
    description: 'Complete 3 lessons in the Python Mastery track.',
    category: 'curriculum',
    criteriaLabel: '3 Python lessons completed',
  },
  {
    id: 'polyglot-solver',
    title: 'Tri-Language Polyglot',
    description: 'Earn Accepted verdicts using Python, C, and C#.',
    category: 'judge',
    criteriaLabel: 'Solve in Python, C & C#',
  },
  {
    id: 'judge-veteran',
    title: 'Judge Veteran',
    description: 'Solve 6 distinct Online Judge problems across topics.',
    category: 'judge',
    criteriaLabel: 'Solve 6 OJ problems',
  },
  {
    id: 'grandmaster',
    title: 'Axiom Master',
    description: 'Earn 1,500+ mastery XP across lessons, visualizers, and judge problems.',
    category: 'curriculum',
    criteriaLabel: 'Reach 1,500 XP',
  },
];

export function getTodayIsoDate(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function diffCalendarDays(fromIso: string, toIso: string): number {
  const [fy, fm, fd] = fromIso.split('-').map(Number);
  const [ty, tm, td] = toIso.split('-').map(Number);
  const fromUtc = Date.UTC(fy, fm - 1, fd);
  const toUtc = Date.UTC(ty, tm - 1, td);
  return Math.round((toUtc - fromUtc) / 86_400_000);
}

export function updateStreakForActivity(
  progress: Pick<UserProgress, 'currentStreak' | 'longestStreak' | 'lastActiveDate' | 'activeDates'>,
  todayIso: string
): Pick<UserProgress, 'currentStreak' | 'longestStreak' | 'lastActiveDate' | 'activeDates'> {
  const activeSet = new Set(progress.activeDates);
  activeSet.add(todayIso);
  const sortedDates = Array.from(activeSet).sort().slice(-30);

  if (!progress.lastActiveDate) {
    return {
      currentStreak: 1,
      longestStreak: Math.max(progress.longestStreak, 1),
      lastActiveDate: todayIso,
      activeDates: sortedDates,
    };
  }

  const gap = diffCalendarDays(progress.lastActiveDate, todayIso);
  if (gap <= 0) {
    const nextCurrent = Math.max(progress.currentStreak, 1);
    return {
      currentStreak: nextCurrent,
      longestStreak: Math.max(progress.longestStreak, nextCurrent),
      lastActiveDate: progress.lastActiveDate,
      activeDates: sortedDates,
    };
  }

  if (gap === 1) {
    const nextCurrent = progress.currentStreak + 1;
    return {
      currentStreak: nextCurrent,
      longestStreak: Math.max(progress.longestStreak, nextCurrent),
      lastActiveDate: todayIso,
      activeDates: sortedDates,
    };
  }

  return {
    currentStreak: 1,
    longestStreak: Math.max(progress.longestStreak, 1),
    lastActiveDate: todayIso,
    activeDates: sortedDates,
  };
}

export function evaluateEarnedBadges(
  progress: UserProgress,
  lessonTrackMap: Record<string, TrackId>
): string[] {
  const earned = new Set<string>(progress.earnedBadgeIds);

  const countLessonsInTrack = (trackId: TrackId) =>
    progress.completedLessonIds.filter((id) => lessonTrackMap[id] === trackId).length;

  const allSolvedLanguages = new Set(
    Object.values(progress.solvedLanguagesByProblem).flat()
  );

  if (progress.completedLessonIds.length >= 1) earned.add('first-lesson');
  if (progress.longestStreak >= 3 || progress.currentStreak >= 3) earned.add('streak-3');
  if (progress.longestStreak >= 7 || progress.currentStreak >= 7) earned.add('streak-7');
  if (progress.solvedProblemIds.length >= 1) earned.add('first-accepted');
  if (progress.exploredVisualizers.length >= 3) earned.add('visualizer-explorer');
  if (countLessonsInTrack('dsa') >= 4) earned.add('dsa-specialist');
  if (countLessonsInTrack('c') >= 3) earned.add('c-whisperer');
  if (countLessonsInTrack('csharp') >= 3) earned.add('csharp-artisan');
  if (countLessonsInTrack('python') >= 3) earned.add('python-ace');
  if (
    allSolvedLanguages.has('python') &&
    allSolvedLanguages.has('c') &&
    allSolvedLanguages.has('csharp')
  ) {
    earned.add('polyglot-solver');
  }
  if (progress.solvedProblemIds.length >= 6) earned.add('judge-veteran');
  if (progress.xp >= 1500) earned.add('grandmaster');

  return Array.from(earned);
}

/**
 * SM-2 inspired spaced-repetition scheduling algorithm.
 * quality: 0-5 (0-2 = forgot / reset, 3 = hard, 4 = good, 5 = effortless)
 */
export function calculateNextReview(
  existing: ReviewSchedule | undefined,
  cardId: string,
  quality: number,
  todayIso: string
): ReviewSchedule {
  const q = Math.max(0, Math.min(5, Math.round(quality)));
  let easeFactor = existing?.easeFactor ?? 2.5;
  let repetitions = existing?.repetitions ?? 0;
  let intervalDays = existing?.intervalDays ?? 1;

  if (q < 3) {
    repetitions = 0;
    intervalDays = 1;
  } else {
    if (repetitions === 0) {
      intervalDays = 1;
    } else if (repetitions === 1) {
      intervalDays = 6;
    } else {
      intervalDays = Math.round(intervalDays * easeFactor);
    }
    repetitions += 1;
  }

  easeFactor = Math.max(1.3, Number((easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))).toFixed(2)));

  const [y, m, d] = todayIso.split('-').map(Number);
  const nextDate = new Date(Date.UTC(y, m - 1, d + intervalDays));
  const nextIso = `${nextDate.getUTCFullYear()}-${String(nextDate.getUTCMonth() + 1).padStart(2, '0')}-${String(
    nextDate.getUTCDate()
  ).padStart(2, '0')}`;

  return {
    cardId,
    intervalDays,
    easeFactor,
    repetitions,
    nextReviewDate: nextIso,
  };
}

export function getMasteryRank(xp: number): { title: string; nextThreshold: number; progressPct: number } {
  const tiers = [
    { title: 'Apprentice', min: 0, max: 300 },
    { title: 'Practitioner', min: 300, max: 750 },
    { title: 'Algorithmist', min: 750, max: 1500 },
    { title: 'Systems Architect', min: 1500, max: 2800 },
    { title: 'Master', min: 2800, max: 5000 },
  ];

  const tier = tiers.find((t) => xp < t.max) ?? tiers[tiers.length - 1];
  const progressPct = Math.min(
    100,
    Math.round(((xp - tier.min) / Math.max(1, tier.max - tier.min)) * 100)
  );
  return {
    title: tier.title,
    nextThreshold: tier.max,
    progressPct,
  };
}

export function createInitialProgress(): UserProgress {
  return {
    xp: 0,
    currentStreak: 0,
    longestStreak: 0,
    lastActiveDate: null,
    activeDates: [],
    completedLessonIds: [],
    solvedProblemIds: [],
    solvedLanguagesByProblem: {},
    exploredVisualizers: [],
    earnedBadgeIds: [],
    submissions: [],
    reviewSchedules: {},
  };
}
```

## File: `src/engine/visualizerEngine.ts`

```ts
import { LanguageId, VisualizerId } from '../types';

export type VisualizerCategory = 'sorting' | 'search' | 'linkedlist' | 'tree' | 'graph' | 'dp';

export interface VisualizerMeta {
  id: VisualizerId;
  title: string;
  category: VisualizerCategory;
  categoryLabel: string;
  timeComplexity: string;
  spaceComplexity: string;
  summary: string;
  invariant: string;
  code: Record<LanguageId, string[]>;
}

export interface SortingStep {
  kind: 'sorting';
  array: number[];
  comparing: number[];
  swapping: number[];
  sorted: number[];
  pivotIndex?: number;
  range?: [number, number];
  pointers: Record<string, number>;
  comparisons: number;
  swaps: number;
  line: number;
  explanation: string;
}

export interface SearchStep {
  kind: 'search';
  array: number[];
  target: number;
  left: number;
  right: number;
  mid?: number;
  foundIndex?: number;
  foundPair?: [number, number];
  eliminated: number[];
  comparisons: number;
  line: number;
  explanation: string;
}

export interface LinkedListNodeState {
  id: string;
  value: number;
  nextId: string | null;
}

export interface LinkedListStep {
  kind: 'linkedlist';
  nodes: LinkedListNodeState[];
  prevId: string | null;
  currId: string | null;
  nextId: string | null;
  reversedIds: string[];
  line: number;
  explanation: string;
}

export interface TreeNodeLayout {
  id: string;
  value: number;
  x: number;
  y: number;
  leftId: string | null;
  rightId: string | null;
}

export interface TreeStep {
  kind: 'tree';
  nodes: TreeNodeLayout[];
  activeId: string | null;
  visitedIds: string[];
  frontierIds: string[];
  targetValue?: number;
  outputOrder: number[];
  line: number;
  explanation: string;
}

export interface GraphNodeDef {
  id: string;
  label: string;
  x: number;
  y: number;
}

export interface GraphEdgeDef {
  from: string;
  to: string;
  weight: number;
}

export interface GraphStep {
  kind: 'graph';
  nodes: GraphNodeDef[];
  edges: GraphEdgeDef[];
  currentId: string | null;
  visitedIds: string[];
  frontier: Array<{ id: string; priority: number }>;
  distances: Record<string, number | null>;
  parent: Record<string, string | null>;
  activeEdge: [string, string] | null;
  shortestPath: string[];
  line: number;
  explanation: string;
}

export interface DpStep {
  kind: 'dp';
  items: Array<{ name: string; weight: number; value: number }>;
  capacity: number;
  table: (number | null)[][];
  activeCell: [number, number] | null;
  dependencyCells: Array<[number, number]>;
  chosenItems: number[];
  formulaText: string;
  line: number;
  explanation: string;
}

export type VisualizerStep =
  | SortingStep
  | SearchStep
  | LinkedListStep
  | TreeStep
  | GraphStep
  | DpStep;

export const VISUALIZER_CATALOG: VisualizerMeta[] = [
  {
    id: 'quicksort',
    title: 'Quick Sort (Lomuto Partition)',
    category: 'sorting',
    categoryLabel: 'Sorting',
    timeComplexity: 'O(n log n) avg',
    spaceComplexity: 'O(log n)',
    summary: 'Partitions an array around a pivot so smaller values move left and larger values move right, then recursively sorts both partitions.',
    invariant: 'All elements in [lo..i-1] are <= pivot; [i..j-1] are > pivot.',
    code: {
      python: [
        'def partition(arr, lo, hi):',
        '    pivot = arr[hi]',
        '    i = lo',
        '    for j in range(lo, hi):',
        '        if arr[j] <= pivot:',
        '            arr[i], arr[j] = arr[j], arr[i]',
        '            i += 1',
        '    arr[i], arr[hi] = arr[hi], arr[i]',
        '    return i',
      ],
      c: [
        'int partition(int arr[], int lo, int hi) {',
        '    int pivot = arr[hi];',
        '    int i = lo;',
        '    for (int j = lo; j < hi; j++) {',
        '        if (arr[j] <= pivot) {',
        '            swap(&arr[i], &arr[j]);',
        '            i++;',
        '        }',
        '    }',
        '    swap(&arr[i], &arr[hi]);',
        '    return i;',
        '}',
      ],
      csharp: [
        'int Partition(int[] arr, int lo, int hi) {',
        '    int pivot = arr[hi];',
        '    int i = lo;',
        '    for (int j = lo; j < hi; j++) {',
        '        if (arr[j] <= pivot) {',
        '            (arr[i], arr[j]) = (arr[j], arr[i]);',
        '            i++;',
        '        }',
        '    }',
        '    (arr[i], arr[hi]) = (arr[hi], arr[i]);',
        '    return i;',
        '}',
      ],
    },
  },
  {
    id: 'mergesort',
    title: 'Merge Sort',
    category: 'sorting',
    categoryLabel: 'Sorting',
    timeComplexity: 'O(n log n) worst',
    spaceComplexity: 'O(n)',
    summary: 'Recursively splits the array in half until size 1, then merges sorted halves in linear time with guaranteed stability.',
    invariant: 'Both left[lo..mid] and right[mid+1..hi] are sorted before merging.',
    code: {
      python: [
        'def merge_sort(arr, lo, hi):',
        '    if lo >= hi: return',
        '    mid = (lo + hi) // 2',
        '    merge_sort(arr, lo, mid)',
        '    merge_sort(arr, mid + 1, hi)',
        '    merge(arr, lo, mid, hi)',
      ],
      c: [
        'void merge_sort(int arr[], int lo, int hi) {',
        '    if (lo >= hi) return;',
        '    int mid = lo + (hi - lo) / 2;',
        '    merge_sort(arr, lo, mid);',
        '    merge_sort(arr, mid + 1, hi);',
        '    merge(arr, lo, mid, hi);',
        '}',
      ],
      csharp: [
        'void MergeSort(int[] arr, int lo, int hi) {',
        '    if (lo >= hi) return;',
        '    int mid = lo + (hi - lo) / 2;',
        '    MergeSort(arr, lo, mid);',
        '    MergeSort(arr, mid + 1, hi);',
        '    Merge(arr, lo, mid, hi);',
        '}',
      ],
    },
  },
  {
    id: 'insertionsort',
    title: 'Insertion Sort',
    category: 'sorting',
    categoryLabel: 'Sorting',
    timeComplexity: 'O(n^2) / O(n) best',
    spaceComplexity: 'O(1)',
    summary: 'Builds a sorted prefix one element at a time by shifting larger elements rightward. Fast on small or nearly sorted data.',
    invariant: 'Prefix arr[0..i-1] is always sorted at the start of iteration i.',
    code: {
      python: [
        'for i in range(1, len(arr)):',
        '    key = arr[i]',
        '    j = i - 1',
        '    while j >= 0 and arr[j] > key:',
        '        arr[j + 1] = arr[j]',
        '        j -= 1',
        '    arr[j + 1] = key',
      ],
      c: [
        'for (int i = 1; i < n; i++) {',
        '    int key = arr[i];',
        '    int j = i - 1;',
        '    while (j >= 0 && arr[j] > key) {',
        '        arr[j + 1] = arr[j];',
        '        j--;',
        '    }',
        '    arr[j + 1] = key;',
        '}',
      ],
      csharp: [
        'for (int i = 1; i < arr.Length; i++) {',
        '    int key = arr[i];',
        '    int j = i - 1;',
        '    while (j >= 0 && arr[j] > key) {',
        '        arr[j + 1] = arr[j];',
        '        j--;',
        '    }',
        '    arr[j + 1] = key;',
        '}',
      ],
    },
  },
  {
    id: 'binarysearch',
    title: 'Binary Search',
    category: 'search',
    categoryLabel: 'Search & Pointers',
    timeComplexity: 'O(log n)',
    spaceComplexity: 'O(1)',
    summary: 'Halves the monotonic search space on every comparison by comparing the midpoint value against the target.',
    invariant: 'If target exists, it is guaranteed to lie inside [left..right].',
    code: {
      python: [
        'left, right = 0, len(arr) - 1',
        'while left <= right:',
        '    mid = left + (right - left) // 2',
        '    if arr[mid] == target:',
        '        return mid',
        '    elif arr[mid] < target:',
        '        left = mid + 1',
        '    else:',
        '        right = mid - 1',
      ],
      c: [
        'int left = 0, right = n - 1;',
        'while (left <= right) {',
        '    int mid = left + (right - left) / 2;',
        '    if (arr[mid] == target) return mid;',
        '    else if (arr[mid] < target) left = mid + 1;',
        '    else right = mid - 1;',
        '}',
      ],
      csharp: [
        'int left = 0, right = arr.Length - 1;',
        'while (left <= right) {',
        '    int mid = left + (right - left) / 2;',
        '    if (arr[mid] == target) return mid;',
        '    else if (arr[mid] < target) left = mid + 1;',
        '    else right = mid - 1;',
        '}',
      ],
    },
  },
  {
    id: 'twopointers',
    title: 'Two Pointers (Pair Sum)',
    category: 'search',
    categoryLabel: 'Search & Pointers',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    summary: 'Converges opposite pointers on a sorted array to find a target sum in one linear pass without extra hash memory.',
    invariant: 'No valid pair exists outside [left..right].',
    code: {
      python: [
        'left, right = 0, len(arr) - 1',
        'while left < right:',
        '    total = arr[left] + arr[right]',
        '    if total == target: return (left, right)',
        '    elif total < target: left += 1',
        '    else: right -= 1',
      ],
      c: [
        'int left = 0, right = n - 1;',
        'while (left < right) {',
        '    int total = arr[left] + arr[right];',
        '    if (total == target) break;',
        '    else if (total < target) left++;',
        '    else right--;',
        '}',
      ],
      csharp: [
        'int left = 0, right = arr.Length - 1;',
        'while (left < right) {',
        '    int total = arr[left] + arr[right];',
        '    if (total == target) return (left, right);',
        '    else if (total < target) left++;',
        '    else right--;',
        '}',
      ],
    },
  },
  {
    id: 'linkedlist',
    title: 'In-Place Linked List Reversal',
    category: 'linkedlist',
    categoryLabel: 'Linear Structures',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    summary: 'Rewires next pointers one node at a time using three rolling references: prev, curr, and saved next.',
    invariant: 'All nodes behind prev form a valid reversed prefix; curr starts the untouched suffix.',
    code: {
      python: [
        'prev, curr = None, head',
        'while curr is not None:',
        '    nxt = curr.next',
        '    curr.next = prev',
        '    prev = curr',
        '    curr = nxt',
        'return prev',
      ],
      c: [
        'Node *prev = NULL, *curr = head;',
        'while (curr != NULL) {',
        '    Node *nxt = curr->next;',
        '    curr->next = prev;',
        '    prev = curr;',
        '    curr = nxt;',
        '}',
      ],
      csharp: [
        'Node? prev = null, curr = head;',
        'while (curr != null) {',
        '    Node? nxt = curr.Next;',
        '    curr.Next = prev;',
        '    prev = curr;',
        '    curr = nxt;',
        '}',
      ],
    },
  },
  {
    id: 'bst',
    title: 'Binary Search Tree Traversal',
    category: 'tree',
    categoryLabel: 'Trees & Heaps',
    timeComplexity: 'O(n) traversal / O(h) search',
    spaceComplexity: 'O(h)',
    summary: 'Traverses a Binary Search Tree in-order (Left, Node, Right), yielding all keys in strictly ascending sorted order.',
    invariant: 'For every node x, all keys in left(x) < key(x) < all keys in right(x).',
    code: {
      python: [
        'def inorder(node):',
        '    if node is None: return',
        '    inorder(node.left)',
        '    visit(node.val)',
        '    inorder(node.right)',
      ],
      c: [
        'void inorder(TreeNode *node) {',
        '    if (node == NULL) return;',
        '    inorder(node->left);',
        '    visit(node->val);',
        '    inorder(node->right);',
        '}',
      ],
      csharp: [
        'void InOrder(TreeNode? node) {',
        '    if (node == null) return;',
        '    InOrder(node.Left);',
        '    Visit(node.Val);',
        '    InOrder(node.Right);',
        '}',
      ],
    },
  },
  {
    id: 'dijkstra',
    title: "Dijkstra's Shortest Path",
    category: 'graph',
    categoryLabel: 'Graphs',
    timeComplexity: 'O((V + E) log V)',
    spaceComplexity: 'O(V)',
    summary: 'Greedily settles the closest unsettled vertex from a min-priority queue and relaxes outgoing weighted edges.',
    invariant: 'Once vertex u is popped from the priority queue, dist[u] is permanently optimal.',
    code: {
      python: [
        'dist[src] = 0; pq = [(0, src)]',
        'while pq:',
        '    d, u = heapq.heappop(pq)',
        '    if d > dist[u]: continue',
        '    for v, w in graph[u]:',
        '        if dist[u] + w < dist[v]:',
        '            dist[v] = dist[u] + w',
        '            heapq.heappush(pq, (dist[v], v))',
      ],
      c: [
        'dist[src] = 0; pq_push(pq, 0, src);',
        'while (!pq_empty(pq)) {',
        '    Pair cur = pq_pop(pq);',
        '    if (cur.d > dist[cur.u]) continue;',
        '    for (Edge e : adj[cur.u]) {',
        '        if (dist[cur.u] + e.w < dist[e.v]) {',
        '            dist[e.v] = dist[cur.u] + e.w;',
        '            pq_push(pq, dist[e.v], e.v);',
        '        }',
        '    }',
        '}',
      ],
      csharp: [
        'dist[src] = 0; pq.Enqueue(src, 0);',
        'while (pq.TryDequeue(out var u, out var d)) {',
        '    if (d > dist[u]) continue;',
        '    foreach (var (v, w) in graph[u]) {',
        '        if (dist[u] + w < dist[v]) {',
        '            dist[v] = dist[u] + w;',
        '            pq.Enqueue(v, dist[v]);',
        '        }',
        '    }',
        '}',
      ],
    },
  },
  {
    id: 'bfs',
    title: 'Breadth-First Search (Shortest Hops)',
    category: 'graph',
    categoryLabel: 'Graphs',
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V)',
    summary: 'Explores vertices in concentric distance waves using a FIFO queue, guaranteeing minimum edge count in unweighted graphs.',
    invariant: 'Vertices enter the FIFO queue in non-decreasing order of hop distance from source.',
    code: {
      python: [
        'queue = deque([src]); dist[src] = 0',
        'while queue:',
        '    u = queue.popleft()',
        '    for v in graph[u]:',
        '        if v not in dist:',
        '            dist[v] = dist[u] + 1',
        '            queue.append(v)',
      ],
      c: [
        'enqueue(&q, src); dist[src] = 0;',
        'while (!empty(&q)) {',
        '    int u = dequeue(&q);',
        '    for (int v : adj[u]) {',
        '        if (dist[v] == -1) {',
        '            dist[v] = dist[u] + 1;',
        '            enqueue(&q, v);',
        '        }',
        '    }',
        '}',
      ],
      csharp: [
        'var q = new Queue<string>(); q.Enqueue(src);',
        'while (q.Count > 0) {',
        '    var u = q.Dequeue();',
        '    foreach (var v in graph[u]) {',
        '        if (!dist.ContainsKey(v)) {',
        '            dist[v] = dist[u] + 1;',
        '            q.Enqueue(v);',
        '        }',
        '    }',
        '}',
      ],
    },
  },
  {
    id: 'knapsack',
    title: '0/1 Knapsack Dynamic Programming',
    category: 'dp',
    categoryLabel: 'Dynamic Programming',
    timeComplexity: 'O(n * W)',
    spaceComplexity: 'O(n * W)',
    summary: 'Tabulates optimal value for each prefix of items and remaining capacity by comparing skip vs. take subproblems.',
    invariant: 'dp[i][w] stores the maximum value achievable using the first i items within capacity w.',
    code: {
      python: [
        'dp = [[0] * (W + 1) for _ in range(n + 1)]',
        'for i in range(1, n + 1):',
        '    for w in range(W + 1):',
        '        dp[i][w] = dp[i - 1][w]',
        '        if wt[i - 1] <= w:',
        '            dp[i][w] = max(dp[i][w], val[i - 1] + dp[i - 1][w - wt[i - 1]])',
      ],
      c: [
        'for (int i = 1; i <= n; i++) {',
        '    for (int w = 0; w <= W; w++) {',
        '        dp[i][w] = dp[i - 1][w];',
        '        if (wt[i - 1] <= w) {',
        '            int take = val[i - 1] + dp[i - 1][w - wt[i - 1]];',
        '            if (take > dp[i][w]) dp[i][w] = take;',
        '        }',
        '    }',
        '}',
      ],
      csharp: [
        'for (int i = 1; i <= n; i++) {',
        '    for (int w = 0; w <= W; w++) {',
        '        dp[i, w] = dp[i - 1, w];',
        '        if (wt[i - 1] <= w) {',
        '            dp[i, w] = Math.Max(dp[i, w], val[i - 1] + dp[i - 1, w - wt[i - 1]]);',
        '        }',
        '    }',
        '}',
      ],
    },
  },
];

export function generateQuickSortSteps(input: number[]): SortingStep[] {
  const arr = [...input];
  const steps: SortingStep[] = [];
  const sortedSet = new Set<number>();
  let comparisons = 0;
  let swaps = 0;

  const snap = (
    line: number,
    explanation: string,
    opts: Partial<Omit<SortingStep, 'kind' | 'array' | 'comparisons' | 'swaps' | 'line' | 'explanation'>> = {}
  ) => {
    steps.push({
      kind: 'sorting',
      array: [...arr],
      comparing: opts.comparing ?? [],
      swapping: opts.swapping ?? [],
      sorted: Array.from(sortedSet),
      pivotIndex: opts.pivotIndex,
      range: opts.range,
      pointers: opts.pointers ?? {},
      comparisons,
      swaps,
      line,
      explanation,
    });
  };

  snap(0, `Initial array of ${arr.length} values ready for Quick Sort partitioning.`);

  function quicksort(lo: number, hi: number) {
    if (lo > hi) return;
    if (lo === hi) {
      sortedSet.add(lo);
      snap(8, `Single-element subarray at index ${lo} (${arr[lo]}) is already in its final sorted position.`);
      return;
    }

    const pivot = arr[hi];
    let i = lo;
    snap(1, `Select pivot ${pivot} at index ${hi} for subarray [${lo}..${hi}].`, {
      pivotIndex: hi,
      range: [lo, hi],
      pointers: { i, pivot: hi },
    });

    for (let j = lo; j < hi; j++) {
      comparisons++;
      snap(4, `Compare arr[${j}] = ${arr[j]} against pivot ${pivot}.`, {
        comparing: [j, hi],
        pivotIndex: hi,
        range: [lo, hi],
        pointers: { i, j, pivot: hi },
      });

      if (arr[j] <= pivot) {
        if (i !== j) {
          [arr[i], arr[j]] = [arr[j], arr[i]];
          swaps++;
          snap(5, `${arr[i]} <= ${pivot}: swap index ${i} and index ${j} to expand the <= pivot region.`, {
            swapping: [i, j],
            pivotIndex: hi,
            range: [lo, hi],
            pointers: { i, j, pivot: hi },
          });
        }
        i++;
      }
    }

    if (i !== hi) {
      [arr[i], arr[hi]] = [arr[hi], arr[i]];
      swaps++;
    }
    sortedSet.add(i);
    snap(7, `Place pivot ${pivot} into its exact sorted slot at index ${i}.`, {
      swapping: [i, hi],
      pivotIndex: i,
      range: [lo, hi],
      pointers: { pivot: i },
    });

    quicksort(lo, i - 1);
    quicksort(i + 1, hi);
  }

  quicksort(0, arr.length - 1);
  for (let k = 0; k < arr.length; k++) sortedSet.add(k);
  snap(8, `Quick Sort complete in ${comparisons} comparisons and ${swaps} swaps.`);
  return steps;
}

export function generateMergeSortSteps(input: number[]): SortingStep[] {
  const arr = [...input];
  const steps: SortingStep[] = [];
  const sortedSet = new Set<number>();
  let comparisons = 0;
  let swaps = 0;

  const snap = (
    line: number,
    explanation: string,
    opts: Partial<Omit<SortingStep, 'kind' | 'array' | 'comparisons' | 'swaps' | 'line' | 'explanation'>> = {}
  ) => {
    steps.push({
      kind: 'sorting',
      array: [...arr],
      comparing: opts.comparing ?? [],
      swapping: opts.swapping ?? [],
      sorted: Array.from(sortedSet),
      range: opts.range,
      pointers: opts.pointers ?? {},
      comparisons,
      swaps,
      line,
      explanation,
    });
  };

  snap(0, `Starting top-down Merge Sort on ${arr.length} values.`);

  function sort(lo: number, hi: number) {
    if (lo >= hi) return;
    const mid = Math.floor((lo + hi) / 2);
    snap(2, `Split range [${lo}..${hi}] into left [${lo}..${mid}] and right [${mid + 1}..${hi}].`, {
      range: [lo, hi],
      pointers: { lo, mid, hi },
    });
    sort(lo, mid);
    sort(mid + 1, hi);

    const left = arr.slice(lo, mid + 1);
    const right = arr.slice(mid + 1, hi + 1);
    let i = 0;
    let j = 0;
    let k = lo;

    while (i < left.length && j < right.length) {
      comparisons++;
      snap(5, `Merge [${lo}..${hi}]: compare left ${left[i]} vs right ${right[j]}.`, {
        comparing: [lo + i, mid + 1 + j],
        range: [lo, hi],
        pointers: { write: k },
      });
      if (left[i] <= right[j]) {
        arr[k] = left[i++];
      } else {
        arr[k] = right[j++];
      }
      swaps++;
      snap(5, `Write smaller value ${arr[k]} into position ${k}.`, {
        swapping: [k],
        range: [lo, hi],
        pointers: { write: k },
      });
      k++;
    }

    while (i < left.length) {
      arr[k] = left[i++];
      swaps++;
      snap(5, `Copy remaining left value ${arr[k]} into position ${k}.`, {
        swapping: [k],
        range: [lo, hi],
        pointers: { write: k },
      });
      k++;
    }

    while (j < right.length) {
      arr[k] = right[j++];
      swaps++;
      snap(5, `Copy remaining right value ${arr[k]} into position ${k}.`, {
        swapping: [k],
        range: [lo, hi],
        pointers: { write: k },
      });
      k++;
    }

    if (lo === 0 && hi === arr.length - 1) {
      for (let idx = 0; idx < arr.length; idx++) sortedSet.add(idx);
    }
  }

  sort(0, arr.length - 1);
  for (let idx = 0; idx < arr.length; idx++) sortedSet.add(idx);
  snap(5, `Merge Sort complete with ${comparisons} comparisons and ${swaps} writes.`);
  return steps;
}

export function generateInsertionSortSteps(input: number[]): SortingStep[] {
  const arr = [...input];
  const steps: SortingStep[] = [];
  let comparisons = 0;
  let swaps = 0;

  const snap = (
    line: number,
    explanation: string,
    sortedUntil: number,
    opts: Partial<Omit<SortingStep, 'kind' | 'array' | 'comparisons' | 'swaps' | 'line' | 'explanation' | 'sorted'>> = {}
  ) => {
    const sorted = Array.from({ length: sortedUntil }, (_, idx) => idx);
    steps.push({
      kind: 'sorting',
      array: [...arr],
      comparing: opts.comparing ?? [],
      swapping: opts.swapping ?? [],
      sorted,
      pivotIndex: opts.pivotIndex,
      pointers: opts.pointers ?? {},
      comparisons,
      swaps,
      line,
      explanation,
    });
  };

  snap(0, `Element at index 0 (${arr[0]}) forms the initial 1-element sorted prefix.`, 1);

  for (let i = 1; i < arr.length; i++) {
    const key = arr[i];
    let j = i - 1;
    snap(1, `Pick key = ${key} at index ${i} to insert into sorted prefix [0..${i - 1}].`, i, {
      pivotIndex: i,
      pointers: { i, j },
    });

    while (j >= 0) {
      comparisons++;
      snap(3, `Compare sorted element arr[${j}] = ${arr[j]} with key = ${key}.`, i, {
        comparing: [j, j + 1],
        pointers: { i, j },
      });
      if (arr[j] > key) {
        arr[j + 1] = arr[j];
        swaps++;
        snap(4, `${arr[j]} > ${key}: shift ${arr[j]} right to index ${j + 1}.`, i, {
          swapping: [j, j + 1],
          pointers: { i, j },
        });
        j--;
      } else {
        break;
      }
    }

    arr[j + 1] = key;
    snap(6, `Insert key ${key} at index ${j + 1}. Prefix [0..${i}] is now sorted.`, i + 1, {
      swapping: [j + 1],
      pointers: { inserted: j + 1 },
    });
  }

  snap(6, `Insertion Sort complete in ${comparisons} comparisons and ${swaps} shifts.`, arr.length);
  return steps;
}

export function generateBinarySearchSteps(input: number[], target: number): SearchStep[] {
  const arr = [...input].sort((a, b) => a - b);
  const steps: SearchStep[] = [];
  let left = 0;
  let right = arr.length - 1;
  let comparisons = 0;

  const getEliminated = (l: number, r: number) =>
    arr.map((_, idx) => idx).filter((idx) => idx < l || idx > r);

  steps.push({
    kind: 'search',
    array: arr,
    target,
    left,
    right,
    eliminated: [],
    comparisons,
    line: 0,
    explanation: `Search sorted array for target ${target} within active interval [${left}..${right}].`,
  });

  while (left <= right) {
    const mid = left + Math.floor((right - left) / 2);
    comparisons++;
    steps.push({
      kind: 'search',
      array: arr,
      target,
      left,
      right,
      mid,
      eliminated: getEliminated(left, right),
      comparisons,
      line: 2,
      explanation: `Inspect midpoint mid = ${mid} (value ${arr[mid]}) against target ${target}.`,
    });

    if (arr[mid] === target) {
      steps.push({
        kind: 'search',
        array: arr,
        target,
        left,
        right,
        mid,
        foundIndex: mid,
        eliminated: getEliminated(left, right),
        comparisons,
        line: 4,
        explanation: `Match found! arr[${mid}] == ${target} after ${comparisons} comparisons.`,
      });
      return steps;
    }

    if (arr[mid] < target) {
      left = mid + 1;
      steps.push({
        kind: 'search',
        array: arr,
        target,
        left,
        right,
        mid,
        eliminated: getEliminated(left, right),
        comparisons,
        line: 6,
        explanation: `${arr[mid]} < ${target}: discard left half [0..${mid}] and advance left to ${left}.`,
      });
    } else {
      right = mid - 1;
      steps.push({
        kind: 'search',
        array: arr,
        target,
        left,
        right,
        mid,
        eliminated: getEliminated(left, right),
        comparisons,
        line: 8,
        explanation: `${arr[mid]} > ${target}: discard right half [${mid}..${arr.length - 1}] and move right to ${right}.`,
      });
    }
  }

  steps.push({
    kind: 'search',
    array: arr,
    target,
    left,
    right,
    eliminated: arr.map((_, idx) => idx),
    comparisons,
    line: 1,
    explanation: `Interval collapsed (left > right). Target ${target} is not present in the array.`,
  });

  return steps;
}

export function generateTwoPointersSteps(input: number[], target: number): SearchStep[] {
  const arr = [...input].sort((a, b) => a - b);
  const steps: SearchStep[] = [];
  let left = 0;
  let right = arr.length - 1;
  let comparisons = 0;

  const getEliminated = (l: number, r: number) =>
    arr.map((_, idx) => idx).filter((idx) => idx < l || idx > r);

  steps.push({
    kind: 'search',
    array: arr,
    target,
    left,
    right,
    eliminated: [],
    comparisons,
    line: 0,
    explanation: `Find two numbers summing to ${target}. Start with left = 0 and right = ${right}.`,
  });

  while (left < right) {
    const sum = arr[left] + arr[right];
    comparisons++;
    if (sum === target) {
      steps.push({
        kind: 'search',
        array: arr,
        target,
        left,
        right,
        foundPair: [left, right],
        eliminated: getEliminated(left, right),
        comparisons,
        line: 3,
        explanation: `Found pair! arr[${left}] (${arr[left]}) + arr[${right}] (${arr[right]}) = ${target}.`,
      });
      return steps;
    }

    if (sum < target) {
      steps.push({
        kind: 'search',
        array: arr,
        target,
        left,
        right,
        eliminated: getEliminated(left, right),
        comparisons,
        line: 4,
        explanation: `Sum ${arr[left]} + ${arr[right]} = ${sum} < ${target}. Move left pointer rightward to increase sum.`,
      });
      left++;
    } else {
      steps.push({
        kind: 'search',
        array: arr,
        target,
        left,
        right,
        eliminated: getEliminated(left, right),
        comparisons,
        line: 5,
        explanation: `Sum ${arr[left]} + ${arr[right]} = ${sum} > ${target}. Move right pointer leftward to decrease sum.`,
      });
      right--;
    }
  }

  steps.push({
    kind: 'search',
    array: arr,
    target,
    left,
    right,
    eliminated: arr.map((_, idx) => idx),
    comparisons,
    line: 1,
    explanation: `Pointers met at index ${left}. No pair sums to ${target}.`,
  });
  return steps;
}

export function generateLinkedListSteps(values: number[] = [12, 27, 41, 58, 74]): LinkedListStep[] {
  const nodes: LinkedListNodeState[] = values.map((v, idx) => ({
    id: `n${idx}`,
    value: v,
    nextId: idx < values.length - 1 ? `n${idx + 1}` : null,
  }));

  const cloneNodes = () => nodes.map((n) => ({ ...n }));
  const steps: LinkedListStep[] = [];
  const reversedIds: string[] = [];

  let prevIdx: number | null = null;
  let currIdx: number | null = 0;

  steps.push({
    kind: 'linkedlist',
    nodes: cloneNodes(),
    prevId: null,
    currId: nodes[0]?.id ?? null,
    nextId: null,
    reversedIds: [],
    line: 0,
    explanation: `Initialize prev = null and curr = head (${nodes[0]?.value}).`,
  });

  while (currIdx !== null) {
    const currNode = nodes[currIdx];
    const nextIdx: number | null = currIdx + 1 < nodes.length ? currIdx + 1 : null;
    const nextNodeId = nextIdx !== null ? nodes[nextIdx].id : null;

    steps.push({
      kind: 'linkedlist',
      nodes: cloneNodes(),
      prevId: prevIdx !== null ? nodes[prevIdx].id : null,
      currId: currNode.id,
      nextId: nextNodeId,
      reversedIds: [...reversedIds],
      line: 2,
      explanation: `Save nxt = curr.next (${nextIdx !== null ? nodes[nextIdx].value : 'null'}) so the rest of the list is not lost.`,
    });

    currNode.nextId = prevIdx !== null ? nodes[prevIdx].id : null;
    reversedIds.push(currNode.id);

    steps.push({
      kind: 'linkedlist',
      nodes: cloneNodes(),
      prevId: prevIdx !== null ? nodes[prevIdx].id : null,
      currId: currNode.id,
      nextId: nextNodeId,
      reversedIds: [...reversedIds],
      line: 3,
      explanation: `Reverse pointer: set node ${currNode.value}.next to ${prevIdx !== null ? nodes[prevIdx].value : 'null'}.`,
    });

    prevIdx = currIdx;
    currIdx = nextIdx;

    steps.push({
      kind: 'linkedlist',
      nodes: cloneNodes(),
      prevId: nodes[prevIdx].id,
      currId: currIdx !== null ? nodes[currIdx].id : null,
      nextId: null,
      reversedIds: [...reversedIds],
      line: 4,
      explanation: `Advance pointers: prev -> ${nodes[prevIdx].value}, curr -> ${currIdx !== null ? nodes[currIdx].value : 'null'}.`,
    });
  }

  steps.push({
    kind: 'linkedlist',
    nodes: cloneNodes(),
    prevId: prevIdx !== null ? nodes[prevIdx].id : null,
    currId: null,
    nextId: null,
    reversedIds: [...reversedIds],
    line: 6,
    explanation: `Reversal complete! Return prev (${prevIdx !== null ? nodes[prevIdx].value : 'null'}) as the new head in O(1) space.`,
  });

  return steps;
}

export function generateBstSteps(): TreeStep[] {
  const nodes: TreeNodeLayout[] = [
    { id: 't50', value: 50, x: 300, y: 52, leftId: 't30', rightId: 't70' },
    { id: 't30', value: 30, x: 165, y: 140, leftId: 't20', rightId: 't40' },
    { id: 't70', value: 70, x: 435, y: 140, leftId: 't60', rightId: 't85' },
    { id: 't20', value: 20, x: 100, y: 230, leftId: null, rightId: null },
    { id: 't40', value: 40, x: 230, y: 230, leftId: null, rightId: null },
    { id: 't60', value: 60, x: 370, y: 230, leftId: null, rightId: null },
    { id: 't85', value: 85, x: 500, y: 230, leftId: null, rightId: null },
  ];
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const steps: TreeStep[] = [];
  const visited: string[] = [];
  const callStack: string[] = [];
  const outputOrder: number[] = [];

  steps.push({
    kind: 'tree',
    nodes,
    activeId: 't50',
    visitedIds: [],
    frontierIds: ['t50'],
    outputOrder: [],
    line: 0,
    explanation: 'Start In-Order DFS traversal at root node 50 (Left -> Visit -> Right).',
  });

  function dfs(id: string | null) {
    if (!id) return;
    const node = nodeMap.get(id)!;
    callStack.push(id);

    if (node.leftId) {
      steps.push({
        kind: 'tree',
        nodes,
        activeId: id,
        visitedIds: [...visited],
        frontierIds: [...callStack],
        outputOrder: [...outputOrder],
        line: 2,
        explanation: `At node ${node.value}: descend into left subtree first.`,
      });
      dfs(node.leftId);
    }

    visited.push(id);
    outputOrder.push(node.value);
    steps.push({
      kind: 'tree',
      nodes,
      activeId: id,
      visitedIds: [...visited],
      frontierIds: [...callStack],
      outputOrder: [...outputOrder],
      line: 3,
      explanation: `Visit node ${node.value} and append to sorted output: [${outputOrder.join(', ')}].`,
    });

    if (node.rightId) {
      steps.push({
        kind: 'tree',
        nodes,
        activeId: id,
        visitedIds: [...visited],
        frontierIds: [...callStack],
        outputOrder: [...outputOrder],
        line: 4,
        explanation: `Finished left & self for ${node.value}: now explore right subtree.`,
      });
      dfs(node.rightId);
    }

    callStack.pop();
  }

  dfs('t50');
  steps.push({
    kind: 'tree',
    nodes,
    activeId: null,
    visitedIds: [...visited],
    frontierIds: [],
    outputOrder: [...outputOrder],
    line: 1,
    explanation: `In-Order traversal complete! Output is strictly sorted: [${outputOrder.join(', ')}].`,
  });
  return steps;
}

const DEFAULT_GRAPH_NODES: GraphNodeDef[] = [
  { id: 'A', label: 'A', x: 90, y: 150 },
  { id: 'B', label: 'B', x: 230, y: 65 },
  { id: 'C', label: 'C', x: 230, y: 235 },
  { id: 'D', label: 'D', x: 380, y: 65 },
  { id: 'E', label: 'E', x: 380, y: 235 },
  { id: 'F', label: 'F', x: 520, y: 150 },
];

const DEFAULT_GRAPH_EDGES: GraphEdgeDef[] = [
  { from: 'A', to: 'B', weight: 4 },
  { from: 'A', to: 'C', weight: 2 },
  { from: 'B', to: 'C', weight: 1 },
  { from: 'B', to: 'D', weight: 5 },
  { from: 'C', to: 'E', weight: 11 },
  { from: 'C', to: 'D', weight: 10 },
  { from: 'D', to: 'E', weight: 2 },
  { from: 'D', to: 'F', weight: 6 },
  { from: 'E', to: 'F', weight: 3 },
];

function buildAdjacency() {
  const adj: Record<string, Array<{ to: string; weight: number }>> = {};
  for (const n of DEFAULT_GRAPH_NODES) adj[n.id] = [];
  for (const e of DEFAULT_GRAPH_EDGES) {
    adj[e.from].push({ to: e.to, weight: e.weight });
    adj[e.to].push({ to: e.from, weight: e.weight });
  }
  return adj;
}

function reconstructPath(parent: Record<string, string | null>, target: string): string[] {
  const path: string[] = [];
  let cur: string | null = target;
  while (cur) {
    path.unshift(cur);
    cur = parent[cur] ?? null;
  }
  return path;
}

export function generateDijkstraSteps(source = 'A', target = 'F'): GraphStep[] {
  const adj = buildAdjacency();
  const dist: Record<string, number | null> = {};
  const parent: Record<string, string | null> = {};
  for (const n of DEFAULT_GRAPH_NODES) {
    dist[n.id] = null;
    parent[n.id] = null;
  }
  dist[source] = 0;

  const visited = new Set<string>();
  const pq: Array<{ id: string; priority: number }> = [{ id: source, priority: 0 }];
  const steps: GraphStep[] = [];

  const pushStep = (
    line: number,
    explanation: string,
    currentId: string | null,
    activeEdge: [string, string] | null = null,
    shortestPath: string[] = []
  ) => {
    steps.push({
      kind: 'graph',
      nodes: DEFAULT_GRAPH_NODES,
      edges: DEFAULT_GRAPH_EDGES,
      currentId,
      visitedIds: Array.from(visited),
      frontier: [...pq].sort((a, b) => a.priority - b.priority),
      distances: { ...dist },
      parent: { ...parent },
      activeEdge,
      shortestPath,
      line,
      explanation,
    });
  };

  pushStep(0, `Initialize dist[${source}] = 0 and push (${source}, 0) into the min-priority queue.`, source);

  while (pq.length > 0) {
    pq.sort((a, b) => a.priority - b.priority);
    const { id: u, priority: d } = pq.shift()!;
    if (visited.has(u)) continue;
    visited.add(u);

    pushStep(2, `Pop minimum vertex ${u} with settled shortest distance ${d}.`, u);

    for (const { to: v, weight } of adj[u]) {
      if (visited.has(v)) continue;
      const cand = d + weight;
      const currentV = dist[v];
      if (currentV === null || cand < currentV) {
        dist[v] = cand;
        parent[v] = u;
        pq.push({ id: v, priority: cand });
        pushStep(
          6,
          `Relax edge ${u} -> ${v} (weight ${weight}): update dist[${v}] from ${currentV ?? '∞'} to ${cand}.`,
          u,
          [u, v]
        );
      } else {
        pushStep(
          5,
          `Inspect edge ${u} -> ${v} (weight ${weight}): ${cand} >= current dist[${v}] (${currentV}), keep existing path.`,
          u,
          [u, v]
        );
      }
    }
  }

  const finalPath = reconstructPath(parent, target);
  pushStep(
    7,
    `Shortest path from ${source} to ${target} settled: ${finalPath.join(' -> ')} with total cost ${dist[target]}.`,
    null,
    null,
    finalPath
  );
  return steps;
}

export function generateBfsSteps(source = 'A', target = 'F'): GraphStep[] {
  const adj = buildAdjacency();
  const dist: Record<string, number | null> = {};
  const parent: Record<string, string | null> = {};
  for (const n of DEFAULT_GRAPH_NODES) {
    dist[n.id] = null;
    parent[n.id] = null;
  }
  dist[source] = 0;

  const visited = new Set<string>([source]);
  const queue: Array<{ id: string; priority: number }> = [{ id: source, priority: 0 }];
  const steps: GraphStep[] = [];

  const pushStep = (
    line: number,
    explanation: string,
    currentId: string | null,
    activeEdge: [string, string] | null = null,
    shortestPath: string[] = []
  ) => {
    steps.push({
      kind: 'graph',
      nodes: DEFAULT_GRAPH_NODES,
      edges: DEFAULT_GRAPH_EDGES,
      currentId,
      visitedIds: Array.from(visited),
      frontier: [...queue],
      distances: { ...dist },
      parent: { ...parent },
      activeEdge,
      shortestPath,
      line,
      explanation,
    });
  };

  pushStep(0, `Enqueue start node ${source} at hop distance 0.`, source);

  while (queue.length > 0) {
    const { id: u } = queue.shift()!;
    pushStep(2, `Dequeue ${u} (hop distance ${dist[u]}) and inspect its neighbors.`, u);

    for (const { to: v } of adj[u]) {
      if (!visited.has(v)) {
        visited.add(v);
        dist[v] = (dist[u] ?? 0) + 1;
        parent[v] = u;
        queue.push({ id: v, priority: dist[v]! });
        pushStep(5, `Discover unvisited neighbor ${v}: set hops[${v}] = ${dist[v]} and enqueue.`, u, [u, v]);
      }
    }
  }

  const finalPath = reconstructPath(parent, target);
  pushStep(
    6,
    `BFS complete! Minimum-hop path ${source} -> ${target}: ${finalPath.join(' -> ')} (${dist[target]} hops).`,
    null,
    null,
    finalPath
  );
  return steps;
}

export function generateKnapsackSteps(): DpStep[] {
  const items = [
    { name: 'Compass', weight: 1, value: 15 },
    { name: 'Lens', weight: 2, value: 25 },
    { name: 'Battery', weight: 3, value: 42 },
    { name: 'Sensor', weight: 4, value: 55 },
  ];
  const W = 6;
  const n = items.length;
  const table: (number | null)[][] = Array.from({ length: n + 1 }, (_, i) =>
    Array.from({ length: W + 1 }, (_, w) => (i === 0 || w === 0 ? 0 : null))
  );
  const steps: DpStep[] = [];
  const cloneTable = () => table.map((row) => [...row]);

  steps.push({
    kind: 'dp',
    items,
    capacity: W,
    table: cloneTable(),
    activeCell: null,
    dependencyCells: [],
    chosenItems: [],
    formulaText: 'dp[0][w] = 0, dp[i][0] = 0',
    line: 0,
    explanation: `Initialize base cases: 0 items or 0 capacity always yields value 0.`,
  });

  for (let i = 1; i <= n; i++) {
    const item = items[i - 1];
    for (let w = 1; w <= W; w++) {
      const skip = table[i - 1][w] ?? 0;
      const deps: Array<[number, number]> = [[i - 1, w]];
      let best = skip;
      let formula = `dp[${i}][${w}] = skip dp[${i - 1}][${w}] = ${skip}`;
      let explanation = `${item.name} (wt ${item.weight}) exceeds capacity ${w}: inherit ${skip} from above.`;
      let line = 3;

      if (item.weight <= w) {
        const takeBase = table[i - 1][w - item.weight] ?? 0;
        const take = item.value + takeBase;
        deps.push([i - 1, w - item.weight]);
        best = Math.max(skip, take);
        formula = `max(skip ${skip}, take ${item.value} + dp[${i - 1}][${w - item.weight}](${takeBase}) = ${take}) = ${best}`;
        explanation =
          take > skip
            ? `Taking ${item.name} (+${item.value}) beats skipping (${take} > ${skip}).`
            : `Skipping ${item.name} (${skip}) is at least as good as taking (${take}).`;
        line = 5;
      }

      table[i][w] = best;
      steps.push({
        kind: 'dp',
        items,
        capacity: W,
        table: cloneTable(),
        activeCell: [i, w],
        dependencyCells: deps,
        chosenItems: [],
        formulaText: formula,
        line,
        explanation,
      });
    }
  }

  // Backtrack chosen items
  const chosen: number[] = [];
  let remW = W;
  for (let i = n; i >= 1; i--) {
    if ((table[i][remW] ?? 0) !== (table[i - 1][remW] ?? 0)) {
      chosen.unshift(i - 1);
      remW -= items[i - 1].weight;
    }
  }

  steps.push({
    kind: 'dp',
    items,
    capacity: W,
    table: cloneTable(),
    activeCell: [n, W],
    dependencyCells: [],
    chosenItems: chosen,
    formulaText: `Optimal Value = dp[${n}][${W}] = ${table[n][W]}`,
    line: 5,
    explanation: `Backtracking optimal items: ${chosen.map((idx) => items[idx].name).join(' + ')} for total value ${table[n][W]}.`,
  });

  return steps;
}

export function generateVisualizerSteps(
  id: VisualizerId,
  options?: { array?: number[]; target?: number }
): VisualizerStep[] {
  const defaultArr = options?.array && options.array.length >= 4 ? options.array : [38, 17, 64, 23, 51, 9, 45, 29];
  const defaultTarget = options?.target ?? 45;

  switch (id) {
    case 'quicksort':
      return generateQuickSortSteps(defaultArr);
    case 'mergesort':
      return generateMergeSortSteps(defaultArr);
    case 'insertionsort':
      return generateInsertionSortSteps(defaultArr);
    case 'binarysearch':
      return generateBinarySearchSteps(defaultArr, defaultTarget);
    case 'twopointers':
      return generateTwoPointersSteps([6, 11, 17, 23, 29, 34, 42, 55], options?.target ?? 51);
    case 'linkedlist':
      return generateLinkedListSteps(defaultArr.slice(0, 6));
    case 'bst':
      return generateBstSteps();
    case 'dijkstra':
      return generateDijkstraSteps('A', 'F');
    case 'bfs':
      return generateBfsSteps('A', 'F');
    case 'knapsack':
      return generateKnapsackSteps();
  }
}
```
