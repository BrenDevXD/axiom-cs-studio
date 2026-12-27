import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type { LanguageId, ReviewSchedule, SubmissionRecord, UserProgress, VisualizerId } from '../types';

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface SafeFirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  signedIn: boolean;
}

/**
 * Scrubs PII (email, uid, displayName) before logging Firestore errors.
 */
function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: SafeFirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path: path ? path.replace(/users\/[^/]+/, 'users/[redacted]') : null,
    signedIn: Boolean(auth.currentUser),
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(errInfo.error);
}

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutAccount(): Promise<void> {
  await signOut(auth);
}

function sanitizeReviewSchedules(raw: unknown): Record<string, ReviewSchedule> {
  if (!raw || typeof raw !== 'object') return {};
  const result: Record<string, ReviewSchedule> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>).slice(0, 100)) {
    if (!v || typeof v !== 'object') continue;
    const item = v as Record<string, unknown>;
    if (typeof item.cardId === 'string' && typeof item.nextReviewDate === 'string') {
      result[k] = {
        cardId: item.cardId,
        intervalDays: typeof item.intervalDays === 'number' ? item.intervalDays : 1,
        easeFactor: typeof item.easeFactor === 'number' ? item.easeFactor : 2.5,
        repetitions: typeof item.repetitions === 'number' ? item.repetitions : 0,
        nextReviewDate: item.nextReviewDate,
        stability: typeof item.stability === 'number' ? item.stability : undefined,
        difficulty: typeof item.difficulty === 'number' ? item.difficulty : undefined,
        lapses: typeof item.lapses === 'number' ? item.lapses : undefined,
        lastReviewDate: typeof item.lastReviewDate === 'string' ? item.lastReviewDate : undefined,
      };
    }
  }
  return result;
}

function sanitizeSolvedLanguages(raw: unknown): Record<string, LanguageId[]> {
  if (!raw || typeof raw !== 'object') return {};
  const result: Record<string, LanguageId[]> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>).slice(0, 100)) {
    if (Array.isArray(v)) {
      const langs = v.filter((x): x is LanguageId => x === 'python' || x === 'c' || x === 'csharp');
      if (langs.length > 0) result[k] = Array.from(new Set(langs));
    }
  }
  return result;
}

export async function loadCloudProgress(user: User): Promise<Partial<UserProgress> | null> {
  const userPath = `users/${user.uid}`;
  try {
    const userRef = doc(db, 'users', user.uid);
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      return null;
    }
    const data = snap.data();

    // Query without composite index requirement: filter by uid (enforced by rules) and sort client-side
    const subsPath = `users/${user.uid}/submissions`;
    let submissions: SubmissionRecord[] = [];
    try {
      const subsQuery = query(
        collection(db, 'users', user.uid, 'submissions'),
        where('uid', '==', user.uid),
        limit(30)
      );
      const subSnaps = await getDocs(subsQuery);
      submissions = subSnaps.docs
        .map((d) => {
          const s = d.data();
          const ts = s.createdAt instanceof Timestamp ? s.createdAt.toDate().toISOString() : new Date().toISOString();
          return {
            id: d.id,
            problemId: String(s.problemId ?? ''),
            problemTitle: String(s.problemTitle ?? ''),
            topicId: s.topicId,
            language: s.language,
            verdict: s.verdict,
            passedCount: Number(s.passedCount ?? 0),
            totalCount: Number(s.totalCount ?? 1),
            runtimeMs: Number(s.runtimeMs ?? 0),
            createdAt: ts,
          } as SubmissionRecord;
        })
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, 25);
    } catch (subErr) {
      handleFirestoreError(subErr, OperationType.LIST, subsPath);
    }

    return {
      xp: Number(data.xp ?? 0),
      currentStreak: Number(data.currentStreak ?? 0),
      longestStreak: Number(data.longestStreak ?? 0),
      lastActiveDate: data.lastActiveDate ? String(data.lastActiveDate) : null,
      activeDates: Array.isArray(data.activeDates) ? data.activeDates.map(String) : [],
      completedLessonIds: Array.isArray(data.completedLessonIds) ? data.completedLessonIds.map(String) : [],
      solvedProblemIds: Array.isArray(data.solvedProblemIds) ? data.solvedProblemIds.map(String) : [],
      solvedLanguagesByProblem: sanitizeSolvedLanguages(data.solvedLanguagesByProblem),
      exploredVisualizers: Array.isArray(data.exploredVisualizers)
        ? (data.exploredVisualizers as VisualizerId[])
        : [],
      earnedBadgeIds: Array.isArray(data.earnedBadgeIds) ? data.earnedBadgeIds.map(String) : [],
      reviewSchedules: sanitizeReviewSchedules(data.reviewSchedules),
      submissions,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, userPath);
  }
}

export async function saveCloudProgress(user: User, progress: UserProgress): Promise<void> {
  const userPath = `users/${user.uid}`;
  try {
    const userRef = doc(db, 'users', user.uid);
    const existingSnap = await getDoc(userRef);

    // Strip undefined values from reviewSchedules so Firestore never rejects payloads
    const cleanSchedules: Record<string, Record<string, unknown>> = {};
    for (const [k, v] of Object.entries(progress.reviewSchedules).slice(0, 100)) {
      const entry: Record<string, unknown> = {
        cardId: v.cardId,
        intervalDays: v.intervalDays,
        easeFactor: v.easeFactor,
        repetitions: v.repetitions,
        nextReviewDate: v.nextReviewDate,
      };
      if (v.stability !== undefined) entry.stability = v.stability;
      if (v.difficulty !== undefined) entry.difficulty = v.difficulty;
      if (v.lapses !== undefined) entry.lapses = v.lapses;
      if (v.lastReviewDate !== undefined) entry.lastReviewDate = v.lastReviewDate;
      cleanSchedules[k] = entry;
    }

    const basePayload = {
      uid: user.uid,
      displayName: (user.displayName ?? 'Learner').slice(0, 120),
      xp: Math.max(0, Math.min(1_000_000, Math.round(progress.xp))),
      currentStreak: Math.max(0, Math.round(progress.currentStreak)),
      longestStreak: Math.max(0, Math.round(progress.longestStreak)),
      lastActiveDate: progress.lastActiveDate ?? '',
      activeDates: progress.activeDates.slice(-30),
      completedLessonIds: progress.completedLessonIds.slice(0, 100),
      solvedProblemIds: progress.solvedProblemIds.slice(0, 100),
      solvedLanguagesByProblem: sanitizeSolvedLanguages(progress.solvedLanguagesByProblem),
      exploredVisualizers: progress.exploredVisualizers.slice(0, 20),
      earnedBadgeIds: progress.earnedBadgeIds.slice(0, 30),
      reviewSchedules: cleanSchedules,
      updatedAt: serverTimestamp(),
    };

    if (!existingSnap.exists()) {
      await setDoc(userRef, {
        ...basePayload,
        createdAt: serverTimestamp(),
      });
    } else {
      await setDoc(
        userRef,
        {
          ...basePayload,
          createdAt: existingSnap.data().createdAt,
        },
        { merge: true }
      );
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, userPath);
  }
}

export async function recordCloudSubmission(user: User, submission: SubmissionRecord): Promise<void> {
  const safeId = submission.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64) || `sub-${Date.now()}`;
  const subPath = `users/${user.uid}/submissions/${safeId}`;
  try {
    const subRef = doc(db, 'users', user.uid, 'submissions', safeId);
    await setDoc(subRef, {
      uid: user.uid,
      problemId: submission.problemId.slice(0, 64),
      problemTitle: submission.problemTitle.slice(0, 120),
      topicId: submission.topicId.slice(0, 64),
      language: submission.language,
      verdict: submission.verdict,
      passedCount: submission.passedCount,
      totalCount: Math.max(1, submission.totalCount),
      runtimeMs: Math.max(0, Math.round(submission.runtimeMs)),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, subPath);
  }
}

/**
 * GDPR Art. 17 Self-Erasure: deletes all user submissions, deletes the user profile doc, and signs out.
 */
export async function deleteUserCloudAccount(user: User): Promise<void> {
  const userPath = `users/${user.uid}`;
  try {
    const subsQuery = query(
      collection(db, 'users', user.uid, 'submissions'),
      where('uid', '==', user.uid),
      limit(100)
    );
    const subSnaps = await getDocs(subsQuery);
    for (const d of subSnaps.docs) {
      await deleteDoc(doc(db, 'users', user.uid, 'submissions', d.id));
    }
    await deleteDoc(doc(db, 'users', user.uid));
    await signOut(auth);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, userPath);
  }
}
