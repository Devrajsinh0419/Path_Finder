import { cn } from '@/lib/utils';

/** Hand-drawn red-pen tick, used in place of checkmark icons. */
export const PenTick = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    aria-hidden="true"
    className={cn('h-5 w-5 shrink-0 text-pen', className)}
    fill="none"
  >
    <path
      d="M3.5 13.5 C 5.5 14.8, 7.6 16.9, 9.2 19.2 C 12.4 12.6, 16.2 7.4, 21 3.8"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const LOOPS = [
  'M8 18 C 6 6, 46 2, 50 14 C 54 28, 14 32, 7 22 C 4 17, 12 9, 24 7',
  'M10 16 C 10 5, 44 4, 47 15 C 50 27, 16 31, 10 21 C 7 15, 16 8, 27 8',
  'M9 17 C 7 7, 45 3, 49 15 C 52 27, 15 31, 9 22 C 6 16, 14 9, 25 8',
];

/** Hand-drawn red-pen loop drawn around a short value; place inside a `relative` box. */
export const PenCircle = ({ variant = 0, className }: { variant?: number; className?: string }) => (
  <svg
    viewBox="0 0 56 34"
    aria-hidden="true"
    className={cn(
      'pointer-events-none absolute left-1/2 top-1/2 h-[34px] w-14 -translate-x-1/2 -translate-y-1/2 text-pen',
      className,
    )}
    fill="none"
  >
    <path d={LOOPS[variant % LOOPS.length]} stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);
