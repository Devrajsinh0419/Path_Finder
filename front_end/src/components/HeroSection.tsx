import { Link } from 'react-router-dom';
import { Button } from './ui/button';
import { PenCircle } from './PenMarks';

// Example grade sheet shown in the hero (not real student data).
const sampleRows = [
  { code: '03605241', subject: 'Database Management Systems', grade: 'A+', circled: 0 },
  { code: '03605242', subject: 'Python Programming', grade: 'O', circled: 1 },
  { code: '03605243', subject: 'Web Development', grade: 'A', circled: 2 },
  { code: '03605244', subject: 'Computer Networks', grade: 'B' },
  { code: '03605245', subject: 'Mathematics-II', grade: 'P', weak: true },
];

const HeroSection = () => {
  return (
    <section className="relative border-b border-border pt-[4.5rem]">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-16 px-5 py-16 sm:px-8 md:py-24 lg:grid-cols-[1.05fr_1fr] lg:px-12">
        {/* Copy */}
        <div className="flex flex-col gap-7">
          <p className="pen-label">For diploma students, Semesters 1 to 6</p>

          <h1 className="text-[2.9rem] leading-[1.02] tracking-tight sm:text-6xl lg:text-[4.6rem]">
            Your marks already know what you’re <span className="gradient-text">good at.</span>
          </h1>

          <p className="max-w-[36ch] text-lg text-secondary-foreground sm:text-xl">
            PathFinder reads your grade sheets and a five-question skill check, then tells you which tech
            career fits, which subjects hold you back, and what to learn next.
          </p>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button asChild size="lg">
              <Link to="/signup">Read my grade sheet</Link>
            </Button>
            <Button
              variant="link"
              size="lg"
              className="px-2"
              onClick={() => {
                const el = document.getElementById('how-it-works');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              See how it works
            </Button>
          </div>
        </div>

        {/* Annotated grade sheet */}
        <figure className="flex flex-col gap-4">
          <div className="-rotate-[1.2deg] border border-border bg-card px-6 pb-5 pt-6 shadow-[0_1px_0_hsl(var(--border)),0_18px_40px_-24px_hsl(216_41%_18%/0.35)] sm:px-7">
            <div className="flex items-baseline justify-between gap-3 border-b-2 border-foreground pb-2.5">
              <span className="font-display text-[1.375rem] font-semibold">Statement of Grades</span>
              <span className="text-[0.8125rem] text-muted-foreground">Semester 4 · example</span>
            </div>

            <table className="w-full border-collapse text-[0.9375rem]">
              <thead>
                <tr className="border-b border-border text-left text-xs font-bold uppercase tracking-[0.06em] text-muted-foreground">
                  <th scope="col" className="py-2 pr-3 font-bold">Code</th>
                  <th scope="col" className="py-2 pr-3 font-bold">Subject</th>
                  <th scope="col" className="py-2 text-center font-bold">Grade</th>
                </tr>
              </thead>
              <tbody>
                {sampleRows.map((row) => (
                  <tr key={row.code} className="border-b border-secondary last:border-b-0">
                    <td className="py-2.5 pr-3 font-display tabular-nums text-muted-foreground">{row.code}</td>
                    <td className="py-2.5 pr-3">
                      <span className={row.weak ? 'pen-underline' : undefined}>{row.subject}</span>
                    </td>
                    <td className="relative w-14 py-2.5 text-center font-bold">
                      {row.grade}
                      {row.circled !== undefined && <PenCircle variant={row.circled} />}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <figcaption className="max-w-[30ch] pl-6 font-display text-[1.3rem] italic leading-snug text-pen sm:pl-7">
            The circled three point to Backend Development. Fix Maths-II before Semester 5.
          </figcaption>
        </figure>
      </div>
    </section>
  );
};

export default HeroSection;
