import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import AuthLayout from '@/components/AuthLayout';
import { Field, FormError, GoogleLogo, PasswordField, Spinner } from '@/components/AuthFields';
import api from '@/lib/api';
import { toast } from '@/components/ui/use-toast';
import { auth, googleProvider } from '@/lib/firebase';
import { signInWithPopup } from 'firebase/auth';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // ================= NORMAL LOGIN =================
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await api.post('/auth/login/', {
        email,
        password,
      });

      if (response.data.access) {
        localStorage.setItem('access_token', response.data.access);
      }

      if (response.data.refresh) {
        localStorage.setItem('refresh_token', response.data.refresh);
      }

      const userData = {
        id: response.data.id || response.data.user?.id,
        email: response.data.email,
        first_name: response.data.first_name,
        last_name: response.data.last_name,
        role: response.data.role,
      };

      localStorage.setItem('user', JSON.stringify(userData));

      toast({
        title: 'Login successful!',
        description: 'Welcome back!',
      });

      navigate('/dashboard');
    } catch (err: any) {
      console.error('Login error:', err);

      if (err.response?.data) {
        const errorData = err.response.data;

        if (errorData.detail) {
          setError(errorData.detail);
        } else if (errorData.non_field_errors) {
          setError(errorData.non_field_errors[0]);
        } else {
          setError('Invalid email or password');
        }
      } else {
        setError('Login failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  // ================= GOOGLE LOGIN =================
  const handleGoogleSignup = async () => {
    setGoogleLoading(true);
    setError('');

    try {
      const result = await signInWithPopup(auth, googleProvider);
      const idToken = await result.user.getIdToken();

      const response = await api.post('/auth/google/', {
        idToken,
      });

      if (response.data.tokens) {
        localStorage.setItem('access_token', response.data.tokens.access);
        localStorage.setItem('refresh_token', response.data.tokens.refresh);
      }

      if (response.data.user) {
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }

      navigate('/dashboard', {
        state: {
          firstName:
            response.data?.user?.first_name ||
            result.user.displayName?.split(' ')[0] ||
            '',
          lastName:
            response.data?.user?.last_name ||
            result.user.displayName?.split(' ').slice(1).join(' ') ||
            '',
        },
      });
    } catch (err: any) {
      console.error('Google signup error:', err);

      if (err.code === 'auth/popup-closed-by-user') {
        setError('Sign-in cancelled. Please try again.');
      } else if (err.code === 'auth/popup-blocked') {
        setError('Pop-up blocked. Please allow pop-ups for this site.');
      } else {
        setError(err.response?.data?.error || 'Failed to sign up with Google. Please try again.');
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <AuthLayout
      active="login"
      statement={<>Welcome back to <span className="gradient-text">your journey.</span></>}
      note="Your grade sheets and skill check are where you left them."
      title="Welcome back"
      subtitle="Log in to your PathFinder account."
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        {error && <FormError message={error} />}

        <Field
          id="login-email"
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          disabled={loading}
        />

        <PasswordField
          id="login-password"
          label="Password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          disabled={loading}
        />

        <Button type="submit" size="lg" className="w-full" disabled={loading}>
          {loading ? <><Spinner /> Logging in…</> : 'Log in'}
        </Button>

        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <span className="h-px flex-1 bg-border" />
          or
          <span className="h-px flex-1 bg-border" />
        </div>

        <Button
          type="button"
          variant="outline"
          size="lg"
          className="w-full"
          onClick={handleGoogleSignup}
          disabled={googleLoading || loading}
        >
          {googleLoading ? <><Spinner /> Signing in with Google…</> : <><GoogleLogo /> Continue with Google</>}
        </Button>
      </form>

      <p className="text-secondary-foreground">
        Don't have an account?{' '}
        <Link to="/signup" className="font-bold text-foreground underline decoration-pen underline-offset-4 hover:text-pen">
          Sign up
        </Link>
      </p>
    </AuthLayout>
  );
};

export default Login;
