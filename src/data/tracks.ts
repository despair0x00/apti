import { Track } from '../types';

export const TRACKS: Track[] = [
  {
    id: 'number-sense',
    title: 'Number Sense & Mental Speed',
    shortTitle: 'Number Sense',
    description:
      'Ditch slow digit-by-digit algorithms. Learn how fast thinkers split, reshape, and estimate numbers in their head.',
    accent: 'cobalt',
    iconName: 'zap',
    levelTag: 'Foundation',
    axis: 'speed',
  },
  {
    id: 'percentages',
    title: 'Percentages, Ratios & Growth',
    shortTitle: 'Percentages',
    description:
      'Master the single language behind finance, discounts, data charts, and compound scaling from first principles.',
    accent: 'emerald',
    iconName: 'percent',
    levelTag: 'Core Quant',
    axis: 'intuition',
  },
  {
    id: 'probability',
    title: 'Probability & Expected Value',
    shortTitle: 'Probability',
    description:
      'Upgrade your decision-making instinct. See odds visually, defeat base-rate traps, and price uncertainty fast.',
    accent: 'amber',
    iconName: 'dice',
    levelTag: 'Sharp Thinking',
    axis: 'intuition',
  },
  {
    id: 'logic',
    title: 'Logic, Sequences & IQ Patterns',
    shortTitle: 'Logic & IQ',
    description:
      'Train raw fluid intelligence with difference pyramids, modular clocks, elimination grids, and backward reasoning.',
    accent: 'violet',
    iconName: 'brain',
    levelTag: 'Fluid IQ',
    axis: 'patterns',
  },
];

export const ACCENT_MAP = {
  cobalt: {
    text: 'text-[var(--accent)]',
    bg: 'bg-[var(--accent-soft)]',
    border: 'border-[var(--accent-border)]',
    solid: 'bg-[var(--accent)]',
    hex: '#1d4ed8',
  },
  emerald: {
    text: 'text-[var(--emerald)]',
    bg: 'bg-[var(--emerald-soft)]',
    border: 'border-[var(--emerald-border)]',
    solid: 'bg-[var(--emerald)]',
    hex: '#0f766e',
  },
  amber: {
    text: 'text-[var(--amber)]',
    bg: 'bg-[var(--amber-soft)]',
    border: 'border-[var(--amber-border)]',
    solid: 'bg-[var(--amber)]',
    hex: '#b45309',
  },
  violet: {
    text: 'text-[var(--violet)]',
    bg: 'bg-[var(--violet-soft)]',
    border: 'border-[var(--violet-border)]',
    solid: 'bg-[var(--violet)]',
    hex: '#6d28d9',
  },
} as const;
