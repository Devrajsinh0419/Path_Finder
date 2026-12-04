import SectionHeading from './SectionHeading';

const features = [
  {
    number: '01',
    title: 'Smart Grade Analysis',
    description: 'Automatic marks evaluation highlighting your academic strengths and areas for improvement.'
  },
  {
    number: '02',
    title: 'Personalized Dashboard',
    description: 'Track all your progress in one place with visual semester performance graphs.'
  },
  {
    number: '03',
    title: 'Skill & Strength Mapping',
    description: 'Identify your technical competencies and soft skills classified by matching domains.'
  },
  {
    number: '04',
    title: 'Roadmap Guidance',
    description: 'Get step-by-step career path guides outlining the precise skills to learn next.'
  },
];

const FeaturesSection = () => {
  return (
    <div className="border-b border-border bg-secondary">
      <div className="mx-auto flex max-w-6xl flex-col gap-14 px-5 py-20 sm:px-8 md:py-28 lg:px-12">
        <SectionHeading
          eyebrow="Powerful features"
          title={<>Everything you need to <span className="gradient-text">excel</span></>}
          intro="PathFinder combines intelligence and usability to simplify academic insights and career guidance for diploma students."
        />

        <ol className="grid grid-cols-1 gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <li key={feature.number} className="flex flex-col gap-3 border-t-2 border-foreground pt-5">
              <span className="font-display text-4xl italic leading-none text-pen">{feature.number}</span>
              <h3 className="text-2xl leading-tight">{feature.title}</h3>
              <p className="text-[0.9375rem] text-secondary-foreground">{feature.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
};

export default FeaturesSection;
