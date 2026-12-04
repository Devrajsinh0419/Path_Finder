import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '@/lib/api';
import { Button } from '@/components/ui/button';
import FlowLayout from '@/components/FlowLayout';
import { toast } from '@/components/ui/use-toast';

interface Domain {
  name: string;
  description: string;
  score: number;
  skillLevel: string;
  roadmapUrl: string;
}

export function CareerDomains() {
  const navigate = useNavigate();
  const [domains, setDomains] = useState<Domain[]>([]);
  const [loading, setLoading] = useState(true);
  const [userRecommendation, setUserRecommendation] = useState<any>(null);

  useEffect(() => {
    fetchAnalysis();
  }, []);

  const fetchAnalysis = async () => {
    try {
      const response = await api.get('/academics/analysis/');
      
      if (response.data.has_results) {
        setUserRecommendation(response.data.domain_recommendation);
        
        // Create domains with user's scores
        const userDomains = createDomainsWithScores(response.data.domain_recommendation);
        setDomains(userDomains);
      } else {
        // Show default domains without scores
        setDomains(getDefaultDomains());
      }
    } catch (error) {
      console.error('Error fetching analysis:', error);
      toast({
        title: 'Error',
        description: 'Failed to load domain data',
        variant: 'destructive',
      });
      // Show default domains on error
      setDomains(getDefaultDomains());
    } finally {
      setLoading(false);
    }
  };

  const getDefaultDomains = (): Domain[] => {
    return [
      {
        name: 'Frontend Development',
        description: 'Build beautiful and interactive user interfaces using modern frameworks',
        score: 0,
        skillLevel: 'Not Assessed',
        roadmapUrl: 'https://roadmap.sh/frontend'
      },
      {
        name: 'Backend Development',
        description: 'Design and build server-side applications and APIs',
        score: 0,
        skillLevel: 'Not Assessed',
        roadmapUrl: 'https://roadmap.sh/backend'
      },
      {
        name: 'AI/ML',
        description: 'Build intelligent systems using machine learning and artificial intelligence',
        score: 0,
        skillLevel: 'Not Assessed',
        roadmapUrl: 'https://roadmap.sh/ai-data-scientist'
      },
      {
        name: 'Cybersecurity',
        description: 'Protect systems and networks from digital attacks',
        score: 0,
        skillLevel: 'Not Assessed',
        roadmapUrl: 'https://roadmap.sh/cyber-security'
      },
      {
        name: 'Data Science',
        description: 'Extract insights from data using statistical and computational methods',
        score: 0,
        skillLevel: 'Not Assessed',
        roadmapUrl: 'https://roadmap.sh/data-analyst'
      },
      {
        name: 'DevOps',
        description: 'Automate and streamline software development and deployment',
        score: 0,
        skillLevel: 'Not Assessed',
        roadmapUrl: 'https://roadmap.sh/devops'
      },
      {
        name: 'Mobile Development',
        description: 'Create native and cross-platform mobile applications',
        score: 0,
        skillLevel: 'Not Assessed',
        roadmapUrl: 'https://roadmap.sh/android'
      },
    ];
  };

  const createDomainsWithScores = (recommendation: any): Domain[] => {
    const defaultDomains = getDefaultDomains();
    const topDomains = recommendation.top_domains || [];
    
    // Map user's top domains to the default domains
    const domainMap = new Map<string, number>();
    topDomains.forEach((d: any) => {
      // Normalize domain names for matching
      const normalizedName = d.domain.toLowerCase();
      domainMap.set(normalizedName, d.score);
    });

    return defaultDomains.map(domain => {
      const normalizedName = domain.name.toLowerCase();
      let score = 0;

      // Check if this domain matches any of the user's top domains
      for (const [key, value] of domainMap.entries()) {
        if (normalizedName.includes(key) || key.includes(normalizedName.split(' ')[0])) {
          score = value;
          break;
        }
      }

      const skillLevel = getSkillLevel(score);

      return {
        ...domain,
        score: Math.round(score),
        skillLevel
      };
    });
  };

  const getSkillLevel = (score: number): string => {
    if (score === 0) return 'Not Assessed';
    if (score < 100) return 'Beginner';
    if (score < 200) return 'Intermediate';
    if (score < 350) return 'Advanced';
    return 'Expert';
  };

  const getSkillPercentage = (score: number): number => {
    // Maximum score is around 500, so convert to percentage
    return Math.min((score / 500) * 100, 100);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4" role="status">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-foreground/20 border-t-foreground" />
          <p className="text-muted-foreground">Loading career domains…</p>
        </div>
      </div>
    );
  }

  return (
    <FlowLayout
      wide
      eyebrow="Career domains"
      title="Career domains"
      intro="Explore different career paths and find your learning roadmap."
      onBack={() => navigate('/dashboard')}
      backLabel="Back to dashboard"
    >
      {userRecommendation && (
        <p className="font-display text-2xl leading-snug">
          <span className="pen-label mr-3 align-middle font-sans">Recommended for you</span>
          <span className="gradient-text">{userRecommendation.recommended_domain}</span>
        </p>
      )}

      <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {domains.map((domain) => {
          const percentage = getSkillPercentage(domain.score);
          const isRecommended = userRecommendation?.recommended_domain === domain.name;

          return (
            <li
              key={domain.name}
              className={`relative flex flex-col gap-4 bg-card p-6 transition-shadow hover:shadow-[0_14px_30px_-22px_hsl(216_41%_18%/0.45)] ${
                isRecommended ? 'border-2 border-foreground' : 'border border-border'
              }`}
            >
              {isRecommended && <p className="pen-label">Recommended for you</p>}
              <h2 className="text-2xl leading-tight">{domain.name}</h2>
              <p className="text-secondary-foreground">{domain.description}</p>

              <div className="mt-auto flex flex-col gap-2">
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="font-bold">Your skill level</span>
                  <span className={domain.score > 0 ? 'font-bold' : 'text-muted-foreground'}>{domain.skillLevel}</span>
                </div>
                <div className="h-2 bg-secondary">
                  <div className="h-2 bg-primary" style={{ width: `${percentage}%` }} />
                </div>
                {domain.score > 0 && <p className="text-sm text-muted-foreground">Score: {domain.score}</p>}
              </div>

              <Button asChild variant="outline" className="self-start">
                <a
                  href={domain.roadmapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="after:absolute after:inset-0"
                >
                  View roadmap<span aria-hidden="true"> ↗</span>
                  <span className="sr-only"> for {domain.name} (opens in a new tab)</span>
                </a>
              </Button>
            </li>
          );
        })}
      </ul>

      <section className="flex flex-col gap-4 border-t border-border pt-8">
        <h2 className="text-3xl leading-tight">About these roadmaps</h2>
        <p className="max-w-3xl text-secondary-foreground">
          Each domain has a curated learning path from roadmap.sh, a community-driven platform
          that provides step-by-step guides for developers. Click on any domain to explore its
          complete roadmap and start your learning journey.
        </p>

        {!userRecommendation && (
          <div className="flex flex-col items-start gap-3 border-l-2 border-pen pl-4">
            <p className="text-secondary-foreground">
              <strong className="text-foreground">Tip:</strong> Upload your grade sheet to get personalized recommendations
              and see which domains match your strengths!
            </p>
            <Button onClick={() => navigate('/upload-results')} variant="outline" size="sm">
              Upload grade sheet
            </Button>
          </div>
        )}
      </section>
    </FlowLayout>
  );
}
