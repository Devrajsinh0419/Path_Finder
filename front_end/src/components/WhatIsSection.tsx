import { Link } from 'react-router-dom';
import { Button } from './ui/button';
import { PenTick } from './PenMarks';

const benefits = [
  {
    title: "Personalized Recommendations",
    desc: "Get tailor-made career suggestions based on your grades and personal tech interests."
  },
  {
    title: "Skill & Competency Mapping",
    desc: "Identify your strengths, soft skills, and tech knowledge visually sorted by competence levels."
  },
  {
    title: "Actionable Career Roadmaps",
    desc: "Receive step-by-step guides showing which skills, frameworks, and tools to master for your dream job."
  },
  {
    title: "Academic Progress Analysis",
    desc: "Monitor your grades and semester progress to see exactly where you can boost your GPA."
  }
];

// Illustrative values for the index-card graphic.
const semesterBars = [
  { label: 'Sem 1', height: '40%' },
  { label: 'Sem 2', height: '55%' },
  { label: 'Sem 3', height: '70%' },
  { label: 'Sem 4', height: '90%', current: true },
];

const WhatIsSection = () => {
  return (
    <div className="border-b border-border">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-16 px-5 py-20 sm:px-8 md:py-28 lg:grid-cols-12 lg:px-12">
        {/* Index-card illustration */}
        <div aria-hidden="true" className="relative order-last mx-auto h-[390px] w-full max-w-[380px] lg:order-first lg:col-span-5">
          <div className="absolute left-1 top-4 w-[220px] -rotate-3 border border-border bg-card p-4 shadow-[0_1px_0_hsl(var(--border))]">
            <p className="mb-2 font-display text-sm font-semibold">Academic improvement</p>
            <div className="flex h-16 items-end gap-2 border-b border-foreground/30 pt-2">
              {semesterBars.map((bar) => (
                <div
                  key={bar.label}
                  className={`relative flex-1 ${bar.current ? 'bg-foreground' : 'bg-foreground/20'}`}
                  style={{ height: bar.height }}
                >
                  {bar.current && (
                    <span className="absolute -top-5 left-1/2 -translate-x-1/2 font-display text-xs italic text-pen">9.2</span>
                  )}
                </div>
              ))}
            </div>
            <div className="mt-1 flex justify-between text-[0.625rem] text-muted-foreground">
              {semesterBars.map((bar) => <span key={bar.label}>{bar.label}</span>)}
            </div>
          </div>

          <div className="absolute bottom-2 left-6 z-20 w-[210px] rotate-[5deg] border border-border bg-card p-4 shadow-[0_1px_0_hsl(var(--border)),0_14px_30px_-22px_hsl(216_41%_18%/0.4)]">
            <p className="mb-3 font-display text-sm font-semibold">Competency map</p>
            <div className="flex flex-wrap gap-1.5 text-[0.6875rem]">
              {['JavaScript', 'Problem Solving', 'SQL', 'OOPs', 'Git'].map((skill) => (
                <span key={skill} className="rounded-full border border-foreground/25 px-2 py-0.5">{skill}</span>
              ))}
            </div>
          </div>

          <div className="absolute right-0 top-[140px] z-10 w-[190px] rotate-2 border border-border bg-card p-3.5 shadow-[0_1px_0_hsl(var(--border))]">
            <p className="mb-2 font-display text-sm font-semibold">Next career step</p>
            <ol className="flex flex-col gap-1.5 text-xs">
              <li className="flex gap-2"><span className="font-display italic text-pen">i.</span>Database Design</li>
              <li className="flex gap-2"><span className="font-display italic text-pen">ii.</span>REST API Basics</li>
            </ol>
          </div>
        </div>

        {/* Copy */}
        <div className="flex flex-col gap-6 lg:col-span-7">
          <p className="pen-label">Why PathFinder?</p>
          <h2 className="text-4xl leading-[1.05] md:text-5xl">
            Designed to bridge the gap between <span className="gradient-text">academics &amp; industry</span>
          </h2>
          <p className="text-lg text-secondary-foreground">
            PathFinder is specifically engineered to help diploma students find their ideal career path. By analyzing your
            academic progress, identifying core tech competencies, and mapping out a personalized development path, we turn
            your credentials into real opportunities.
          </p>

          <ul className="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2">
            {benefits.map((benefit) => (
              <li key={benefit.title} className="flex items-start gap-3">
                <PenTick className="mt-1" />
                <div>
                  <h3 className="font-sans text-base font-bold tracking-normal">{benefit.title}</h3>
                  <p className="text-[0.9375rem] text-muted-foreground">{benefit.desc}</p>
                </div>
              </li>
            ))}
          </ul>

          <div>
            <Button asChild>
              <Link to="/signup">Get started now</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WhatIsSection;
