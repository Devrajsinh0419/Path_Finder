import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import SectionHeading from '@/components/SectionHeading';
import { PenTick } from '@/components/PenMarks';

const wrap = 'mx-auto max-w-6xl px-5 sm:px-8 lg:px-12';

const About = () => {
  const features = [
    {
      title: 'Performance Analysis',
      description: 'Upload your academic results and get instant insights into your strengths and areas for improvement.'
    },
    {
      title: 'AI-Powered Recommendations',
      description: 'Our machine learning algorithms analyze your performance to suggest the best career paths tailored for you.'
    },
    {
      title: 'Personalized Roadmaps',
      description: 'Get step-by-step learning paths from roadmap.sh customized to your chosen domain and skill level.'
    },
    {
      title: 'Curated Resources',
      description: 'Access hand-picked courses, tutorials, and resources from top platforms like Udemy to accelerate your learning.'
    },
  ];

  const stats = [
    { number: '10+', label: 'Career Domains' },
    { number: '100+', label: 'Curated Courses' },
    { number: 'AI', label: 'Powered Analysis' },
    { number: '24/7', label: 'Access' },
  ];

  const values = [
    {
      title: 'Innovation',
      description: 'We leverage cutting-edge AI and ML technologies to provide the most accurate career recommendations.'
    },
    {
      title: 'Student-Centric',
      description: 'Every feature is designed with students in mind, making career planning accessible and personalized.'
    },
    {
      title: 'Growth-Focused',
      description: 'We help you identify opportunities for growth and provide resources to help you achieve your goals.'
    },
  ];

  const audiences = [
    { title: 'For Students', description: 'Get personalized career guidance based on your actual academic performance' },
    { title: 'Data-Driven Insights', description: 'AI analyzes your grades to identify your strongest domains' },
    { title: 'Clear Roadmaps', description: 'Step-by-step learning paths tailored to your chosen career' },
  ];

  const reasons = [
    'AI-powered analysis of your academic performance',
    'Personalized career recommendations based on your strengths',
    'Access to curated learning resources and roadmaps',
    'Track your progress across multiple semesters',
    'Discover career domains you never considered',
    'Free to use with no hidden costs',
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main>
        {/* Hero */}
        <section className="border-b border-border pt-[4.5rem]">
          <div className={`${wrap} flex flex-col gap-6 py-16 md:py-24`}>
            <p className="pen-label">About PathFinder</p>
            <h1 className="max-w-4xl text-5xl leading-[1.02] md:text-7xl">
              Empowering students to <span className="gradient-text">find their path</span>
            </h1>
            <p className="max-w-3xl text-xl text-secondary-foreground">
              PathFinder is an AI-powered platform that analyzes your academic performance
              and guides you toward the perfect career path with personalized recommendations
              and curated learning resources.
            </p>
          </div>
        </section>

        {/* Stats */}
        <section className="border-b border-border bg-secondary">
          <dl className={`${wrap} grid grid-cols-2 gap-x-10 gap-y-8 py-14 lg:grid-cols-4`}>
            {stats.map((stat) => (
              <div key={stat.label} className="flex flex-col gap-1.5 border-t-2 border-foreground pt-4">
                <dt className="mt-2 font-bold">{stat.label}</dt>
                <dd className="order-first font-display text-5xl font-medium leading-none tracking-tight">{stat.number}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Mission */}
        <section className="border-b border-border">
          <div className={`${wrap} grid grid-cols-1 items-center gap-14 py-20 md:py-28 lg:grid-cols-2`}>
            <div className="flex flex-col gap-6">
              <SectionHeading
                eyebrow="Our mission"
                title={<>Making career decisions <span className="gradient-text">simple &amp; data-driven</span></>}
              />
              <p className="text-lg text-secondary-foreground">
                We believe that every student deserves clarity when choosing their career path.
                That's why we built PathFinder - to transform academic data into actionable insights
                and personalized guidance.
              </p>
              <p className="text-lg text-secondary-foreground">
                By combining machine learning with curated educational resources, we help students
                discover their strengths, explore career options, and create a roadmap for success.
              </p>
            </div>
            <ol className="flex flex-col gap-6 border border-border bg-card p-8 shadow-[0_1px_0_hsl(var(--border))]">
              {audiences.map((item, index) => (
                <li key={item.title} className="flex gap-4">
                  <span className="w-8 shrink-0 font-display text-xl italic text-pen">{['i.', 'ii.', 'iii.'][index]}</span>
                  <div className="flex flex-col gap-1">
                    <h3 className="font-sans text-base font-bold tracking-normal">{item.title}</h3>
                    <p className="text-secondary-foreground">{item.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* How it works */}
        <section className="border-b border-border">
          <div className={`${wrap} flex flex-col gap-12 py-20 md:py-28`}>
            <SectionHeading
              eyebrow="The process"
              title="How PathFinder works"
              intro="A simple, powerful process to discover your ideal career path"
            />
            <ol className="grid grid-cols-1 gap-x-12 gap-y-10 md:grid-cols-2">
              {features.map((feature, index) => (
                <li key={feature.title} className="flex flex-col gap-3 border-t-2 border-foreground pt-5">
                  <span className="font-display text-lg italic text-pen">0{index + 1}</span>
                  <h3 className="text-2xl leading-tight">{feature.title}</h3>
                  <p className="text-secondary-foreground">{feature.description}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Values */}
        <section className="border-b border-border bg-secondary">
          <div className={`${wrap} flex flex-col gap-12 py-20 md:py-28`}>
            <SectionHeading
              eyebrow="What we stand for"
              title="Our core values"
              intro="The principles that guide everything we do"
            />
            <ul className="grid grid-cols-1 gap-x-10 gap-y-10 md:grid-cols-3">
              {values.map((value) => (
                <li key={value.title} className="flex flex-col gap-3 border-t-2 border-foreground pt-5">
                  <h3 className="text-2xl leading-tight">{value.title}</h3>
                  <p className="text-secondary-foreground">{value.description}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Why choose us */}
        <section className="border-b border-border">
          <div className={`${wrap} grid grid-cols-1 items-center gap-14 py-20 md:py-28 lg:grid-cols-[1.2fr_1fr]`}>
            <div className="flex flex-col gap-8">
              <SectionHeading eyebrow="Why us" title={<>Why choose <span className="gradient-text">PathFinder?</span></>} />
              <ul className="flex flex-col gap-4">
                {reasons.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-lg">
                    <PenTick className="mt-1" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-col gap-5 border border-border bg-card p-8 shadow-[0_1px_0_hsl(var(--border)),0_14px_30px_-22px_hsl(216_41%_18%/0.4)]">
              <h3 className="text-3xl leading-tight">Ready to get started?</h3>
              <p className="text-secondary-foreground">
                Join thousands of students who have discovered their ideal career path
                with PathFinder. Upload your results and get personalized recommendations
                in minutes.
              </p>
              <Button asChild size="lg" className="w-full">
                <Link to="/signup">Start your journey</Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Closing call to action */}
        <section>
          <div className={`${wrap} flex flex-col items-center gap-6 py-20 text-center md:py-28`}>
            <h2 className="text-5xl leading-[1.05] md:text-6xl">Your future starts here</h2>
            <p className="max-w-2xl text-xl text-secondary-foreground">
              Don't let uncertainty hold you back. Discover your strengths,
              explore career options, and build your future with confidence.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg">
                <Link to="/signup">Get started free</Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to="/">Learn more</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default About;
