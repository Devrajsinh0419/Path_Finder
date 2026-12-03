import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

interface WordmarkProps {
  to?: string;
  inverted?: boolean;
  className?: string;
}

/** "PathFinder" set in the serif with a red-pen underline. */
const Wordmark = ({ to = '/', inverted = false, className }: WordmarkProps) => (
  <Link
    to={to}
    className={cn(
      'inline-flex flex-col leading-none',
      inverted ? 'text-background' : 'text-foreground',
      className,
    )}
  >
    <span className="font-display text-[1.65rem] font-semibold tracking-tight">PathFinder</span>
    <svg
      viewBox="0 0 140 10"
      aria-hidden="true"
      className="mt-0.5 h-2 w-[7.6rem] text-pen"
      fill="none"
    >
      <path d="M2 6 C 30 2, 70 9, 138 4" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  </Link>
);

export default Wordmark;
