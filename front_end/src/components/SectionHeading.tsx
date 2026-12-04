import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface SectionHeadingProps {
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  className?: string;
}

/** Red-pen eyebrow, serif heading and an optional intro line. */
const SectionHeading = ({ eyebrow, title, intro, className }: SectionHeadingProps) => (
  <div className={cn('flex max-w-2xl flex-col gap-4', className)}>
    <p className="pen-label">{eyebrow}</p>
    <h2 className="text-4xl leading-[1.05] md:text-5xl">{title}</h2>
    {intro && <p className="text-lg text-secondary-foreground">{intro}</p>}
  </div>
);

export default SectionHeading;
