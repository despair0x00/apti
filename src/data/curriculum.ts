import { Exercise, Lesson, Track, TrackId } from '../types';
import { TRACKS } from './tracks';
import { NUMBER_SENSE_LESSONS } from './lessons-number-sense';
import { PERCENTAGE_LESSONS } from './lessons-percentages';
import { PROBABILITY_LESSONS } from './lessons-probability';
import { LOGIC_LESSONS } from './lessons-logic';

export const ALL_LESSONS: Lesson[] = [
  ...NUMBER_SENSE_LESSONS,
  ...PERCENTAGE_LESSONS,
  ...PROBABILITY_LESSONS,
  ...LOGIC_LESSONS,
];

export const ALL_EXERCISES: Exercise[] = ALL_LESSONS.flatMap((l) => l.exercises);

export function getTrack(trackId: TrackId): Track {
  return TRACKS.find((t) => t.id === trackId) ?? TRACKS[0];
}

export function getLessonsByTrack(trackId: TrackId): Lesson[] {
  return ALL_LESSONS.filter((l) => l.trackId === trackId).sort((a, b) => a.order - b.order);
}

export function getLesson(lessonId: string): Lesson | undefined {
  return ALL_LESSONS.find((l) => l.id === lessonId);
}

export function getNextLesson(lessonId: string): Lesson | undefined {
  const idx = ALL_LESSONS.findIndex((l) => l.id === lessonId);
  if (idx === -1 || idx >= ALL_LESSONS.length - 1) return undefined;
  return ALL_LESSONS[idx + 1];
}

export function getExerciseById(exerciseId: string): Exercise | undefined {
  return ALL_EXERCISES.find((e) => e.id === exerciseId);
}

export const DAILY_WARMUPS: Exercise[] = [
  {
    id: 'warmup-1',
    lessonId: 'ns-2',
    prompt: 'Mental Warm-Up: Solve in under 5 seconds',
    subprompt: '16% of 25 = ?',
    type: 'choice',
    options: [
      { label: '4', value: '4' },
      { label: '3.2', value: '3.2' },
      { label: '5', value: '5' },
      { label: '6.25', value: '6.25' },
    ],
    correctAnswer: '4',
    hint: 'Flip it! Percentages are reversible: 25% of 16.',
    explanation: '16% of 25 = 25% of 16 = one quarter of 16 = 4!',
    mentalShortcut: 'x% of y = y% of x — the fastest quant trick in the book.',
    difficulty: 1,
    axis: 'intuition',
  },
  {
    id: 'warmup-2',
    lessonId: 'lg-1',
    prompt: 'Pattern Warm-Up: What comes next?',
    subprompt: '2, 6, 12, 20, 30, ?',
    type: 'choice',
    options: [
      { label: '40', value: '40' },
      { label: '42', value: '42' },
      { label: '44', value: '44' },
      { label: '38', value: '38' },
    ],
    correctAnswer: '42',
    hint: 'Check the gaps: +4, +6, +8, +10...',
    explanation: 'The next jump is +12, so 30 + 12 = 42. (It is also 6 × 7!)',
    mentalShortcut: 'Notice the products: 1×2, 2×3, 3×4, 4×5, 5×6, 6×7.',
    difficulty: 1,
    axis: 'patterns',
  },
  {
    id: 'warmup-3',
    lessonId: 'pc-2',
    prompt: 'Quant Trap Warm-Up: Net result?',
    subprompt: 'A $100 item goes UP 20%, then DOWN 20%. Final price?',
    type: 'choice',
    options: [
      { label: '$100 (unchanged)', value: '100' },
      { label: '$96 (down 4%)', value: '96' },
      { label: '$98 (down 2%)', value: '98' },
      { label: '$104 (up 4%)', value: '104' },
    ],
    correctAnswer: '96',
    hint: 'The 20% drop hits the larger $120 price.',
    explanation: '100 × 1.2 = 120. Then 120 × 0.8 = 96. Never cancels out!',
    mentalShortcut: '+x% then −x% always equals −(x² / 100)%.',
    difficulty: 1,
    axis: 'intuition',
  },
  {
    id: 'warmup-4',
    lessonId: 'ns-1',
    prompt: 'Speed Warm-Up: Calculate left-to-right',
    subprompt: '45² = ?',
    type: 'choice',
    options: [
      { label: '1,925', value: '1925' },
      { label: '2,025', value: '2025' },
      { label: '2,125', value: '2125' },
      { label: '1,825', value: '1825' },
    ],
    correctAnswer: '2025',
    hint: 'Take 4 × 5 and stick 25 on the end.',
    explanation: '4 × 5 = 20, attach 25 → 2025!',
    mentalShortcut: 'Any number ending in 5 squared: n(n+1) followed by 25.',
    difficulty: 1,
    axis: 'speed',
  },
];

export { TRACKS, ACCENT_MAP } from './tracks';
