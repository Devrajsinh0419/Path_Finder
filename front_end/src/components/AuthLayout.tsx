import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import Wordmark from './Wordmark';

interface AuthLayoutProps {
  active: 'login' | 'signup';
  /** Big serif statement on the left panel (desktop only). */
  statement: ReactNode;
  /** Red-pen note under the statement. */
  note: string;
  title: string;
  subtitle: string;
  children: ReactNode;
}

const tabClass = (isActive: boolean) =>
  isActive
    ? 'border-b-2 border-foreground pb-3 font-bold text-foreground'
    : 'pb-3 text-muted-foreground hover:text-foreground';

/** Two-column paper layout shared by the login and signup pages. */
const AuthLayout = ({ active, statement, note, title, subtitle, children }: AuthLayoutProps) => (
  <div className="flex min-h-screen bg-background">
    {/* Statement panel (desktop) */}
    <aside className="hidden flex-col justify-between border-r border-border bg-secondary px-12 py-10 lg:flex lg:w-[46%] xl:px-16">
      <Wordmark />
      <div className="flex max-w-md flex-col gap-6">
        <p className="font-display text-5xl font-medium leading-[1.05] tracking-tight xl:text-6xl">{statement}</p>
        <p className="max-w-[30ch] font-display text-xl italic leading-snug text-pen">{note}</p>
      </div>
      <p className="text-sm text-muted-foreground">Career guidance for diploma students</p>
    </aside>

    {/* Form panel */}
    <main className="flex flex-1 items-center justify-center px-5 py-10 sm:px-8">
      <div className="flex w-full max-w-md flex-col gap-8 animate-fade-in-up">
        <div className="lg:hidden">
          <Wordmark />
        </div>

        <nav className="flex gap-8 border-b border-border" aria-label="Account">
          <Link to="/login" className={tabClass(active === 'login')} aria-current={active === 'login' ? 'page' : undefined}>
            Log in
          </Link>
          <Link to="/signup" className={tabClass(active === 'signup')} aria-current={active === 'signup' ? 'page' : undefined}>
            Sign up
          </Link>
        </nav>

        <div className="flex flex-col gap-2">
          <h1 className="text-4xl leading-tight">{title}</h1>
          <p className="text-secondary-foreground">{subtitle}</p>
        </div>

        {children}
      </div>
    </main>
  </div>
);

export default AuthLayout;
