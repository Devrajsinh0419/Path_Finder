import SectionHeading from './SectionHeading';

const testimonials = [
  {
    name: 'Rahul Sharma',
    role: 'Computer Engineering Student',
    text: 'PathFinder helped me discover Frontend Development as my ideal career path and gave me a clear roadmap to follow.',
  },
  {
    name: 'Priya Patel',
    role: 'Information Technology Student',
    text: 'The academic analysis showed me exactly which subjects were holding me back, allowing me to boost my GPA in the final semester.',
  },
  {
    name: 'Aman Verma',
    role: 'Electronics & Comm. Student',
    text: 'I was confused between higher studies and web design. PathFinder mapped my skills and gave me the confidence to choose web development.',
  }
];

const TestimonialsSection = () => {
  return (
    <div className="border-b border-border bg-secondary">
      <div className="mx-auto flex max-w-6xl flex-col gap-14 px-5 py-20 sm:px-8 md:py-28 lg:px-12">
        <SectionHeading
          eyebrow="Testimonials"
          title={<>Loved by <span className="gradient-text">students</span></>}
          intro="Read how diploma students use PathFinder to assess academic strengths and land custom roadmaps."
        />

        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {testimonials.map((item) => (
            <figure key={item.name} className="flex flex-col justify-between gap-6 border border-border bg-card p-7">
              <blockquote className="flex flex-col gap-2">
                <span aria-hidden="true" className="font-display text-6xl leading-[0.6] text-pen">“</span>
                <p className="font-display text-xl italic leading-snug">{item.text}</p>
              </blockquote>
              <figcaption className="border-t border-border pt-4">
                <p className="font-bold">{item.name}</p>
                <p className="text-sm text-muted-foreground">{item.role}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TestimonialsSection;
