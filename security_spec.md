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
