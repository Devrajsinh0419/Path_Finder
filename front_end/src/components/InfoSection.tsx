import SectionHeading from './SectionHeading';

const steps = [
  {
    step: 'i.',
    title: 'Enter Academic Data',
    description: 'Quickly input your semester marks and diploma credentials into our secure system.'
  },
  {
    step: 'ii.',
    title: 'AI Performance Analysis',
    description: 'Our AI algorithms evaluate your grades to understand your academic trends and strengths.'
  },
  {
    step: 'iii.',
    title: 'Identify Strengths & Weaknesses',
    description: 'Discover your core engineering competencies and see which areas have room for growth.'
  },
  {
    step: 'iv.',
    title: 'Career Recommendations',
    description: 'Receive personalized suggestions for high-matching career domains based on your profile.'
  },
  {
    step: 'v.',
    title: 'Personalized Roadmap',
    description: 'Get a step-by-step skill-building roadmap detailing everything you need to study next.'
  }
];

const InfoSection = () => {
  return (
    <div className="border-b border-border">
      <div className="mx-auto flex max-w-6xl flex-col gap-14 px-5 py-20 sm:px-8 md:py-28 lg:px-12">
        <SectionHeading
          eyebrow="The workflow"
          title={<>How <span className="gradient-text">PathFinder</span> works</>}
          intro="Get from academic entries to your dream career path in five easy, automated steps."
        />

        <ol className="grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-5">
          {steps.map((item) => (
            <li key={item.step} className="flex flex-col gap-2.5 border-t-2 border-foreground pt-4">
              <span className="font-display text-[2.75rem] italic leading-none text-pen">{item.step}</span>
              <h3 className="text-[1.35rem] leading-tight">{item.title}</h3>
              <p className="text-[0.9375rem] text-secondary-foreground">{item.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
};

export default InfoSection;
