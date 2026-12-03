import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '@/lib/api';
import { Button } from '@/components/ui/button';
import Wordmark from '@/components/Wordmark';
import { toast } from '@/components/ui/use-toast';
import { ProfileModal } from '@/components/ProfileModal';

interface AnalysisData {
  has_results: boolean;
  cgpa?: number;
  semester_scores?: Array<{ 
    semester: number; 
    score: number;
    sgpa: number;
    has_data: boolean;
  }>;
  subject_performance?: Array<{ subject: string; marks: number; grade: string }>;
  domain_recommendation?: {
    recommended_domain: string;
    top_domains: Array<{ domain: string; score: number }>;
    weak_areas: string[];
    strong_subjects: string[];
  };
  total_subjects?: number;
  semesters_uploaded?: number[];
  total_semesters?: number;
}

export function Dashboard() {
  const navigate = useNavigate();
  const [analysis, setAnalysis] = useState<AnalysisData | null>(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [showProfile, setShowProfile] = useState(false);

  useEffect(() => {
    fetchAnalysis();
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  const fetchAnalysis = async () => {
    try {
      const response = await api.get('/academics/analysis/');
      setAnalysis(response.data);
    } catch (error) {
      console.error('Error fetching analysis:', error);
      toast({
        title: 'Error',
        description: 'Failed to load analysis data',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4" role="status">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-foreground/20 border-t-foreground" />
          <p className="text-muted-foreground">Loading your dashboard…</p>
        </div>
      </div>
    );
  }

  if (!analysis?.has_results) {
    return (
      <div className="flex min-h-screen items-center justify-center px-5">
        <div className="flex max-w-md flex-col items-center gap-5 text-center">
          <p className="pen-label">Nothing to read yet</p>
          <h1 className="text-4xl leading-tight">Hand in your first grade sheet</h1>
          <p className="text-secondary-foreground">
            Upload your grade sheet to get personalized career recommendations and track your progress.
          </p>
          <Button onClick={() => navigate('/upload-results')} size="lg" className="w-full sm:w-auto">
            Upload grade sheet
          </Button>
        </div>
      </div>
    );
  }

  const recommendation = analysis.domain_recommendation;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <Wordmark to="/dashboard" />
          <button
            onClick={() => setShowProfile(true)}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary font-display text-lg font-semibold text-primary-foreground hover:bg-primary/90"
            aria-label="View profile"
          >
            {user?.first_name?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase()}
          </button>
        </div>
      </header>

      <main className="mx-auto flex max-w-6xl flex-col gap-12 px-5 py-10 sm:px-8 md:py-14">
        <div className="flex flex-col gap-2">
          <p className="pen-label">Your report</p>
          <h1 className="text-4xl leading-tight md:text-5xl">
            Welcome back, {user?.first_name || 'Student'}
          </h1>
          <p className="text-secondary-foreground">Here's your academic performance overview.</p>
        </div>

        {/* Summary */}
        <dl className="grid grid-cols-1 gap-x-10 gap-y-8 sm:grid-cols-3">
          <div className="flex flex-col gap-1 border-t-2 border-foreground pt-4">
            <dt className="text-sm font-bold text-muted-foreground">CGPA</dt>
            <dd className="font-display text-5xl font-medium leading-tight">{analysis.cgpa}</dd>
            <dd className="text-sm text-muted-foreground">Based on {analysis.total_subjects} subjects</dd>
          </div>
          <div className="flex flex-col gap-1 border-t-2 border-foreground pt-4">
            <dt className="text-sm font-bold text-muted-foreground">Best match</dt>
            <dd className="break-words font-display text-3xl font-medium leading-tight">
              <span className="gradient-text">{recommendation?.recommended_domain}</span>
            </dd>
            <dd className="text-sm text-muted-foreground">Based on your strengths</dd>
          </div>
          <div className="flex flex-col gap-1 border-t-2 border-foreground pt-4">
            <dt className="text-sm font-bold text-muted-foreground">Top performer</dt>
            <dd className="break-words font-display text-2xl font-medium leading-tight">
              {recommendation?.strong_subjects?.[0] || 'N/A'}
            </dd>
            <dd className="text-sm text-muted-foreground">Your strongest subject</dd>
          </div>
        </dl>

        {/* Career domain fit */}
        <section className="grid grid-cols-1 gap-10 border border-border bg-card p-6 sm:p-8 lg:grid-cols-[1fr_1.2fr]">
          <div className="flex flex-col gap-4">
            <h2 className="text-3xl leading-tight">Career domain recommendations</h2>
            <p className="text-secondary-foreground">
              Ranked by how well your subjects and skill-check answers fit each domain.
            </p>
            <div>
              <Button onClick={() => navigate('/career-domains')}>View learning roadmap</Button>
            </div>
          </div>
          <ol className="flex flex-col gap-5">
            {recommendation?.top_domains.map((domain, index) => (
              <li key={domain.domain} className="flex flex-col gap-2">
                <div className={`flex items-baseline justify-between gap-3 ${index === 0 ? 'font-bold' : ''}`}>
                  <span className="truncate">
                    <span className="mr-2 font-display italic text-pen">{index + 1}.</span>
                    {domain.domain}
                  </span>
                  <span className="shrink-0 tabular-nums">{domain.score}</span>
                </div>
                <div className="h-2.5 bg-secondary">
                  <div
                    className="h-2.5 bg-primary"
                    style={{ width: `${Math.min((domain.score / 500) * 100, 100)}%` }}
                  />
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* Semester progress */}
        <section className="flex flex-col gap-5">
          <h2 className="text-3xl leading-tight">Semester-wise progress</h2>
          <ol className="grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-3 md:grid-cols-6">
            {analysis.semester_scores?.map((sem) => (
              <li key={sem.semester} className="flex flex-col gap-1 border-t-2 border-foreground pt-3">
                <span className="text-sm font-bold text-muted-foreground">Sem {sem.semester}</span>
                {sem.has_data ? (
                  <>
                    <span className="font-display text-3xl font-medium leading-tight">{sem.score}</span>
                    <span className="text-sm text-muted-foreground">SGPA {sem.sgpa}</span>
                  </>
                ) : (
                  <span className="font-display text-lg italic text-muted-foreground">Not uploaded</span>
                )}
              </li>
            ))}
          </ol>
          {analysis.semesters_uploaded && (
            <p className="text-sm text-muted-foreground">{analysis.total_semesters} of 6 semesters uploaded</p>
          )}
        </section>

        {/* Areas for improvement */}
        {recommendation?.weak_areas && recommendation.weak_areas.length > 0 && (
          <section className="flex flex-col gap-5 border-t border-border pt-8">
            <div className="flex flex-col gap-1">
              <p className="pen-label">Needs work</p>
              <h2 className="text-3xl leading-tight">Areas for improvement</h2>
            </div>
            <ul className="grid grid-cols-1 gap-x-10 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
              {recommendation.weak_areas.map((area) => (
                <li key={area} className="flex flex-col gap-1">
                  <span className="pen-underline break-words font-bold">{area}</span>
                  <span className="text-sm text-muted-foreground">Focus on improving this subject</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Actions */}
        <div className="flex flex-col gap-3 border-t border-border pt-8 sm:flex-row">
          <Button onClick={() => navigate('/upload-results')} variant="outline" className="w-full sm:w-auto">
            Upload new results
          </Button>
          <Button onClick={() => navigate('/resources')} variant="outline" className="w-full sm:w-auto">
            Browse resources
          </Button>
        </div>

        <ProfileModal isOpen={showProfile} onClose={() => setShowProfile(false)} />
      </main>
    </div>
  );
}
