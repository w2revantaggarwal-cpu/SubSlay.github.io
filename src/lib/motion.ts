import type { Transition } from 'framer-motion';

export const DURATIONS = {
  micro: 0.12,
  short: 0.2,
  medium: 0.32,
  long: 0.52,
} as const;

export const EASINGS = {
  standard: [0.2, 0, 0, 1] as const,
  decelerate: [0.16, 1, 0.3, 1] as const,
  accelerate: [0.7, 0, 0.84, 0] as const,
} as const;

export const SPRINGS = {
  gentle: {
    type: 'spring',
    stiffness: 120,
    damping: 20,
  } satisfies Transition,
  snappy: {
    type: 'spring',
    stiffness: 320,
    damping: 28,
  } satisfies Transition,
  bouncy: {
    type: 'spring',
    stiffness: 500,
    damping: 22,
  } satisfies Transition,
} as const;
