import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import FlowLayout from '@/components/FlowLayout';

interface Course {
  title: string;
  instructor: string;
  rating: number;
  students: string;
  url: string;
  level: string;
}

interface CourseCategory {
  name: string;
  courses: Course[];
}

export function Resources() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const categories: CourseCategory[] = [
    {
      name: 'Web Development',
      courses: [
        {
          title: 'The Complete Web Developer Course',
          instructor: 'Rob Percival',
          rating: 4.5,
          students: '300K+',
          url: 'https://www.udemy.com/course/web-design-secrets/',
          level: 'Beginner'
        },
        {
          title: 'Modern React with Redux',
          instructor: 'Stephen Grider',
          rating: 4.6,
          students: '250K+',
          url: 'https://www.udemy.com/course/react-redux/',
          level: 'Intermediate'
        },
        {
          title: 'The Web Developer Bootcamp',
          instructor: 'Colt Steele',
          rating: 4.7,
          students: '400K+',
          url: 'https://www.udemy.com/course/the-web-developer-bootcamp/',
          level: 'Beginner'
        },
      ]
    },
    {
      name: 'AI/ML',
      courses: [
        {
          title: 'Machine Learning A-Z',
          instructor: 'Kirill Eremenko',
          rating: 4.5,
          students: '500K+',
          url: 'https://www.udemy.com/course/machinelearning/',
          level: 'Beginner'
        },
        {
          title: 'Deep Learning Specialization',
          instructor: 'Andrew Ng',
          rating: 4.8,
          students: '300K+',
          url: 'https://www.udemy.com/course/deep-learning-tensorflow-2/',
          level: 'Advanced'
        },
        {
          title: 'Python for Data Science and ML',
          instructor: 'Jose Portilla',
          rating: 4.6,
          students: '400K+',
          url: 'https://www.udemy.com/course/python-for-data-science-and-machine-learning-bootcamp/',
          level: 'Intermediate'
        },
      ]
    },
    {
      name: 'Cybersecurity',
      courses: [
        {
          title: 'Complete Ethical Hacking',
          instructor: 'Zaid Sabih',
          rating: 4.6,
          students: '200K+',
          url: 'https://www.udemy.com/course/learn-ethical-hacking-from-scratch/',
          level: 'Beginner'
        },
        {
          title: 'CompTIA Security+ Certification',
          instructor: 'Jason Dion',
          rating: 4.7,
          students: '150K+',
          url: 'https://www.udemy.com/course/securityplus/',
          level: 'Intermediate'
        },
        {
          title: 'Network Security & Penetration Testing',
          instructor: 'Ermin Kreponic',
          rating: 4.5,
          students: '100K+',
          url: 'https://www.udemy.com/course/network-security-course/',
          level: 'Advanced'
        },
      ]
    },
    {
      name: 'Data Science',
      courses: [
        {
          title: 'Data Science Course 2024',
          instructor: '365 Careers',
          rating: 4.6,
          students: '250K+',
          url: 'https://www.udemy.com/course/the-data-science-course-complete-data-science-bootcamp/',
          level: 'Beginner'
        },
        {
          title: 'Python for Data Analysis',
          instructor: 'Jose Portilla',
          rating: 4.7,
          students: '300K+',
          url: 'https://www.udemy.com/course/learning-python-for-data-analysis-and-visualization/',
          level: 'Intermediate'
        },
      ]
    },
    {
      name: 'Mobile Development',
      courses: [
        {
          title: 'Flutter & Dart - Complete Guide',
          instructor: 'Maximilian Schwarzmüller',
          rating: 4.6,
          students: '180K+',
          url: 'https://www.udemy.com/course/learn-flutter-dart-to-build-ios-android-apps/',
          level: 'Beginner'
        },
        {
          title: 'iOS & Swift - Complete Course',
          instructor: 'Angela Yu',
          rating: 4.8,
          students: '200K+',
          url: 'https://www.udemy.com/course/ios-13-app-development-bootcamp/',
          level: 'Beginner'
        },
      ]
    },
    {
      name: 'DevOps',
      courses: [
        {
          title: 'Docker & Kubernetes',
          instructor: 'Stephen Grider',
          rating: 4.6,
          students: '150K+',
          url: 'https://www.udemy.com/course/docker-and-kubernetes-the-complete-guide/',
          level: 'Intermediate'
        },
        {
          title: 'AWS Certified Solutions Architect',
          instructor: 'Stephane Maarek',
          rating: 4.7,
          students: '300K+',
          url: 'https://www.udemy.com/course/aws-certified-solutions-architect-associate-saa-c03/',
          level: 'Intermediate'
        },
      ]
    },
    {
      name: 'Backend Development',
      courses: [
        {
          title: 'Node.js - The Complete Guide',
          instructor: 'Maximilian Schwarzmüller',
          rating: 4.6,
          students: '200K+',
          url: 'https://www.udemy.com/course/nodejs-the-complete-guide/',
          level: 'Intermediate'
        },
        {
          title: 'Python Django - Complete Course',
          instructor: 'Jose Portilla',
          rating: 4.5,
          students: '180K+',
          url: 'https://www.udemy.com/course/python-and-django-full-stack-web-developer-bootcamp/',
          level: 'Beginner'
        },
      ]
    },
    {
      name: 'Blockchain',
      courses: [
        {
          title: 'Blockchain A-Z',
          instructor: 'Hadelin de Ponteves',
          rating: 4.5,
          students: '120K+',
          url: 'https://www.udemy.com/course/build-your-blockchain-az/',
          level: 'Beginner'
        },
        {
          title: 'Ethereum & Solidity',
          instructor: 'Stephen Grider',
          rating: 4.6,
          students: '100K+',
          url: 'https://www.udemy.com/course/ethereum-and-solidity-the-complete-developers-guide/',
          level: 'Intermediate'
        },
      ]
    },
  ];

  const filteredCategories = categories.filter(category =>
    selectedCategory ? category.name === selectedCategory : true
  ).filter(category =>
    searchQuery 
      ? category.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        category.courses.some(course => 
          course.title.toLowerCase().includes(searchQuery.toLowerCase())
        )
      : true
  );

  return (
    <FlowLayout
      wide
      eyebrow="Reading list"
      title="Learning resources"
      intro="Curated courses to help you master your chosen domain."
      onBack={() => navigate('/dashboard')}
      backLabel="Back to dashboard"
    >
      <div className="flex flex-col gap-5">
        <div className="flex max-w-md flex-col gap-1.5">
          <label htmlFor="resource-search" className="text-sm font-bold">Search</label>
          <Input
            id="resource-search"
            type="search"
            placeholder="Search courses or domains..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
          <Button
            variant={selectedCategory === null ? 'default' : 'outline'}
            onClick={() => setSelectedCategory(null)}
            aria-pressed={selectedCategory === null}
            size="sm"
          >
            All categories
          </Button>
          {categories.map((category) => (
            <Button
              key={category.name}
              variant={selectedCategory === category.name ? 'default' : 'outline'}
              onClick={() => setSelectedCategory(category.name)}
              aria-pressed={selectedCategory === category.name}
              size="sm"
            >
              {category.name}
            </Button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-14">
        {filteredCategories.map((category) => (
          <section key={category.name} className="flex flex-col gap-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-3xl leading-tight">{category.name}</h2>
              <p className="text-sm text-muted-foreground">{category.courses.length} courses available</p>
            </div>

            <ul className="flex flex-col border-t-2 border-foreground">
              {category.courses.map((course) => (
                <li
                  key={course.url}
                  className="relative grid grid-cols-1 gap-x-6 gap-y-2 border-b border-border py-5 transition-colors hover:bg-card sm:grid-cols-[1fr_auto] sm:items-center sm:px-3"
                >
                  <div className="flex flex-col gap-1">
                    <h3 className="font-sans text-lg font-bold tracking-normal">
                      <a
                        href={course.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline-offset-4 decoration-pen after:absolute after:inset-0 hover:underline"
                      >
                        {course.title}
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    </h3>
                    <p className="text-sm text-secondary-foreground">
                      by {course.instructor}
                      <span className="mx-2 text-border" aria-hidden="true">|</span>
                      {course.rating} rating
                      <span className="mx-2 text-border" aria-hidden="true">|</span>
                      {course.students} students
                    </p>
                  </div>
                  <div className="flex items-center gap-5 text-sm">
                    <span className="font-display text-base italic text-pen">{course.level}</span>
                    <span className="font-bold" aria-hidden="true">View course ↗</span>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      {filteredCategories.length === 0 && (
        <div className="flex flex-col gap-2 border-t border-border py-10">
          <h2 className="text-2xl">No courses found</h2>
          <p className="text-secondary-foreground">Try adjusting your search or browse all categories.</p>
        </div>
      )}
    </FlowLayout>
  );
}
