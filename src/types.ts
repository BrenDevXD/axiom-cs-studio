export type AppTab = 'home' | 'curriculum' | 'visualizer' | 'judge' | 'dashboard';

export type ThemeMode = 'system' | 'dark' | 'light' | 'hc-dark' | 'hc-light';
export type ResolvedTheme = 'dark' | 'light' | 'hc-dark' | 'hc-light';

export type TrackId = 'dsa' | 'c' | 'csharp' | 'python';

export type LanguageId = 'python' | 'c' | 'csharp';

export type Difficulty = 'Foundational' | 'Intermediate' | 'Mastery';

export type FsrsRating = 1 | 2 | 3 | 4; // 1=Again, 2=Hard, 3=Good, 4=Easy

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

export type StudyGoal = 'interviews' | 'exams' | 'systems' | 'exploring';
export type DailyPace = 'casual' | 'steady' | 'intense';
export type CelebrationLevel = 'full' | 'subtle' | 'off';

export interface StudioPreferences {
  soundEffects: 'off' | 'on';
  haptics: 'on' | 'off';
  celebrations: CelebrationLevel;
  onboardingCompleted: boolean;
  studyGoal: StudyGoal;
  dailyPace: DailyPace;
  dailyXpGoal: number;
  signInPromptDismissedAtLessons: number | null;
}

export interface ToastItem {
  id: string;
  message: string;
  tone?: 'info' | 'success' | 'warning' | 'danger';
  actionLabel?: string;
  onAction?: () => void;
}

export interface CelebrationPayload {
  kind: 'lesson' | 'badge' | 'combined';
  title: string;
  subtitle?: string;
  xpEarned?: number;
  predictionAccuracyPct?: number;
  streakDays?: number;
  badgeIds?: string[];
  primaryActionLabel?: string;
  onPrimaryAction?: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
  showSignInPrompt?: boolean;
}

export interface XpFlyoutEvent {
  id: string;
  amount: number;
  fromX: number;
  fromY: number;
}

export interface DailyActivityRecord {
  xp: number;
  lessons: number;
  problems: number;
  reviews: number;
}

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
  /** FSRS-6 Memory State */
  stability?: number;
  difficulty?: number;
  lapses?: number;
  lastReviewDate?: string;
}

export interface BadgeDefinition {
  id: string;
  title: string;
  description: string;
  category: 'streak' | 'curriculum' | 'judge' | 'visualizer';
  criteriaLabel: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

export interface UserProgress {
  xp: number;
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string | null;
  activeDates: string[]; // Recent YYYY-MM-DD dates (up to 90 days for 12-week heatmap)
  streakFreezes: number; // Ethical streak freezes (start with 1, earn 1 per 7 active days, max 2)
  frozenDates: string[]; // Dates protected by a streak freeze
  activityByDate: Record<string, DailyActivityRecord>;
  completedFocusSessions: number;
  lastVisitedLessonId?: string | null;
  lastVisitedTrackId?: TrackId;
  completedLessonIds: string[];
  solvedProblemIds: string[];
  solvedLanguagesByProblem: Record<string, LanguageId[]>;
  exploredVisualizers: VisualizerId[];
  earnedBadgeIds: string[];
  submissions: SubmissionRecord[];
  reviewSchedules: Record<string, ReviewSchedule>;
}
