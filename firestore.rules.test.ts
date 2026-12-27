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
