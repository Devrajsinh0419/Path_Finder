import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import Wordmark from './Wordmark';

interface FlowLayoutProps {
  /** Red-pen label above the title. */
  eyebrow?: string;
  title: ReactNode;
  intro?: ReactNode;
  onBack?: () => void;
  backLabel?: string;
  /** Wider column for pages with a sidebar. */
  wide?: boolean;
  children: ReactNode;
}

/** Paper page with a wordmark header, used by the profile, skill check and marks pages. */
const FlowLayout = ({ eyebrow, title, intro, onBack, backLabel = 'Back', wide, children }: FlowLayoutProps) => (
  <div className="min-h-screen bg-background">
    <header className="border-b border-border">
      <div className={cn('mx-auto flex items-center px-5 py-4 sm:px-8', wide ? 'max-w-6xl' : 'max-w-3xl')}>
        <Wordmark />
      </div>
    </header>

    <main className={cn('mx-auto flex flex-col gap-10 px-5 py-10 sm:px-8 md:py-14', wide ? 'max-w-6xl' : 'max-w-3xl')}>
      <div className="flex flex-col gap-2 animate-fade-in-up">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="mb-4 self-start text-sm font-bold text-secondary-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            <span aria-hidden="true">← </span>{backLabel}
          </button>
        )}
        {eyebrow && <p className="pen-label">{eyebrow}</p>}
        <h1 className="text-4xl leading-tight md:text-5xl">{title}</h1>
        {intro && <p className="max-w-2xl text-secondary-foreground">{intro}</p>}
      </div>

      {children}
    </main>
  </div>
);

export default FlowLayout;
