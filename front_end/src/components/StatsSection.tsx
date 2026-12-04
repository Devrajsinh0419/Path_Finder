const stats = [
  {
    value: '500+',
    label: 'Students Guided',
    desc: 'Diploma students matching their profiles.'
  },
  {
    value: '50+',
    label: 'Career Domains',
    desc: 'Covering IT, core engineering & design.'
  },
  {
    value: '95%',
    label: 'Recommendation Accuracy',
    desc: 'Proven match rates based on feedback.'
  },
  {
    value: '1,000+',
    label: 'Career Insights Generated',
    desc: 'Actionable guidance reports delivered.'
  }
];

const StatsSection = () => {
  return (
    <section className="border-b border-border bg-secondary">
      <dl className="mx-auto grid max-w-6xl grid-cols-1 gap-x-10 gap-y-8 px-5 py-14 sm:grid-cols-2 sm:px-8 lg:grid-cols-4 lg:px-12">
        {stats.map((item) => (
          <div key={item.label} className="flex flex-col gap-1.5 border-t-2 border-foreground pt-4">
            <dt className="mt-2 font-bold">{item.label}</dt>
            <dd className="order-first font-display text-5xl font-medium leading-none tracking-tight">
              {item.value}
            </dd>
            <dd className="text-[0.9375rem] text-muted-foreground">{item.desc}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
};

export default StatsSection;
