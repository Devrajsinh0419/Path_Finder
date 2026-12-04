import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import Wordmark from '@/components/Wordmark';
import { useEffect, useState } from 'react';
import api from '@/lib/api';

const navItems = [
  { label: 'Career', to: '/career-domains' },
  { label: 'Resources', to: '/resources' },
  { label: 'Performance', to: '/dashboard' },
  { label: 'Profile', to: '/profile' },
];

interface AcademicProfile {
  full_name?: string;
  enrollment_no?: string;
  college_name?: string;
  current_semester?: number;
  is_completed?: boolean;
}

interface UserProfile {
  email: string;
  username?: string;
  role: string;
  first_name: string;
  last_name: string;
  id: number;
}

const InfoList = ({ rows }: { rows: Array<{ label: string; value?: string | number | null }> }) => (
  <dl className="grid grid-cols-1 border-t-2 border-foreground md:grid-cols-2 md:gap-x-10">
    {rows
      .filter((row) => row.value)
      .map((row) => (
        <div key={row.label} className="flex flex-col gap-0.5 border-b border-border py-3">
          <dt className="text-sm font-bold text-muted-foreground">{row.label}</dt>
          <dd className="break-words">{row.value}</dd>
        </div>
      ))}
  </dl>
);

const Profile = () => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [academicProfile, setAcademicProfile] = useState<AcademicProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [profileComplete, setProfileComplete] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const storedUser = localStorage.getItem('user');

        if (storedUser) {
          const basicUser = JSON.parse(storedUser);
          setUser(basicUser);

          try {
            const response = await api.get('/accounts/profile/');

            if (response.data) {
              const userData = response.data.user;
              const profileData = response.data.profile;

              if (userData) {
                setUser(userData);
              }

              if (profileData) {
                setAcademicProfile(profileData);
                setProfileComplete(profileData.is_completed || false);
              }
            }
          } catch (apiError: any) {
            console.error('Failed to fetch profile:', apiError);
            setProfileComplete(false);
            setError(apiError.response?.data?.error || apiError.message || 'Failed to fetch profile');
          }
        }
      } catch (error) {
        console.error('Error fetching profile:', error);
        setError('Failed to load profile');
      } finally {
        setLoading(false);
      }
    };

    fetchUserProfile();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    setUser(null);
    window.location.href = '/login';
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <Wordmark />
          <nav className="hidden items-center gap-6 md:flex">
            {navItems.map((item) => (
              <Link
                to={item.to}
                key={item.label}
                className="text-[0.95rem] text-foreground/80 underline-offset-[6px] decoration-pen decoration-2 hover:text-foreground hover:underline"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto flex max-w-4xl flex-col gap-10 px-5 py-10 sm:px-8 md:py-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-2">
            <p className="pen-label">Account</p>
            <h1 className="text-4xl leading-tight md:text-5xl">Your profile</h1>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link to="/input-details">{profileComplete ? 'Edit profile' : 'Complete profile'}</Link>
          </Button>
        </div>

        {error && (
          <div role="alert" className="rounded-md border border-pen/30 bg-pen/5 px-4 py-3 text-sm text-pen">
            {error}
          </div>
        )}

        {loading ? (
          <p className="text-muted-foreground" role="status">Loading profile…</p>
        ) : user ? (
          <div className="flex flex-col gap-10 animate-fade-in-up">
            <section className="flex flex-col gap-4">
              <h2 className="text-2xl">Personal information</h2>
              <InfoList
                rows={[
                  { label: 'Email address', value: user.email },
                  { label: 'Name', value: `${user.first_name} ${user.last_name}` },
                  { label: 'Role', value: user.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : 'Student' },
                  { label: 'User ID', value: user.id },
                ]}
              />
            </section>

            {profileComplete && academicProfile ? (
              <section className="flex flex-col gap-4">
                <h2 className="text-2xl">Academic information</h2>
                <InfoList
                  rows={[
                    { label: 'Full name', value: academicProfile.full_name },
                    { label: 'Enrollment number', value: academicProfile.enrollment_no },
                    { label: 'College name', value: academicProfile.college_name },
                    {
                      label: 'Current semester',
                      value: academicProfile.current_semester ? `Semester ${academicProfile.current_semester}` : null,
                    },
                  ]}
                />
              </section>
            ) : (
              <section className="flex flex-col gap-3 border border-pen/30 bg-card p-6">
                <p className="pen-label">Profile incomplete</p>
                <p className="text-secondary-foreground">
                  Complete your academic profile to unlock personalized recommendations and track your progress.
                </p>
                <div>
                  <Button asChild size="sm">
                    <Link to="/input-details">Complete profile now</Link>
                  </Button>
                </div>
              </section>
            )}

            <div>
              <Button variant="destructive" onClick={handleLogout}>Log out</Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-start gap-4">
            <p className="text-secondary-foreground">No user data found.</p>
            <Button asChild>
              <Link to="/login">Go to login</Link>
            </Button>
          </div>
        )}
      </main>
    </div>
  );
};

export default Profile;
