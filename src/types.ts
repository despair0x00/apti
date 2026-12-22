export type ViewMode = 'home' | 'learn' | 'lesson' | 'gym' | 'progress' | 'review';

export type TrackId = 'number-sense' | 'percentages' | 'probability' | 'logic';

export type SkillAxis = 'speed' | 'intuition' | 'patterns' | 'memory';

export type InteractiveWidgetType =
  | 'number-split'
  | 'area-multiply'
  | 'rounding-balance'
  | 'factor-dna'
  | 'percent-grid'
  | 'percent-trap'
  | 'ratio-bars'
  | 'compound-curve'
  | 'prob-matrix'
  | 'bayes-blocks'
  | 'ev-simulator'
  | 'streak-coins'
  | 'diff-pyramid'
  | 'logic-elimination'
  | 'mod-clock'
  | 'reverse-chain';

export interface ExerciseOption {
  label: string;
  value: string;
}

export interface Exercise {
  id: string;
  lessonId: string;
  prompt: string;
  subprompt?: string;
  type: 'choice' | 'number';
  options?: ExerciseOption[];
  correctAnswer: string;
  hint: string;
  explanation: string;
  mentalShortcut: string;
  difficulty: 1 | 2 | 3;
  axis: SkillAxis;
}

export interface Lesson {
  id: string;
  trackId: TrackId;
  order: number;
  title: string;
  subtitle: string;
  durationMin: number;
  xpReward: number;
  intuitionTitle: string;
  intuitionBody: string;
  widgetType: InteractiveWidgetType;
  widgetPrompt: string;
  ruleHeadline: string;
  ruleFormula: string;
  ruleBody: string;
  workedExample: {
    problem: string;
    steps: string[];
    answer: string;
  };
  exercises: Exercise[];
}

export interface Track {
  id: TrackId;
  title: string;
  shortTitle: string;
  description: string;
  accent: 'cobalt' | 'emerald' | 'amber' | 'violet';
  iconName: 'zap' | 'percent' | 'dice' | 'brain';
  levelTag: string;
  axis: SkillAxis;
}

export type GymMode =
  | 'flash-arithmetic'
  | 'sequence-iq'
  | 'n-back'
  | 'compare-fast'
  | 'percent-snap';

export interface GymResult {
  id: string;
  mode: GymMode;
  dateISO: string;
  score: number;
  correct: number;
  total: number;
  avgTimeMs: number;
  bestCombo: number;
  level: number;
  xpEarned: number;
}

export interface MissedQuestionRecord {
  exerciseId: string;
  lessonId: string;
  missedAtISO: string;
  attempts: number;
}

export interface UserProgress {
  xp: number;
  streakDays: number;
  lastActiveDate: string | null;
  dailyExercisesDone: number;
  dailyDate: string;
  completedLessons: Record<
    string,
    {
      completedAtISO: string;
      bestAccuracy: number;
      attempts: number;
    }
  >;
  gymHistory: GymResult[];
  gymLevels: Record<GymMode, number>;
  axisPoints: Record<SkillAxis, number>;
  axisAttempts: Record<SkillAxis, { correct: number; total: number }>;
  missedQueue: MissedQuestionRecord[];
  darkMode: boolean;
  soundEnabled: boolean;
}
