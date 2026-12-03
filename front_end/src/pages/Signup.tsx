import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import AuthLayout from '@/components/AuthLayout';
import { Field, FormError, GoogleLogo, PasswordField, Spinner } from '@/components/AuthFields';
import api from '@/lib/api';
import { signInWithPopup } from 'firebase/auth';
import { auth, googleProvider } from '@/lib/firebase';

const Signup = () => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreeTerms) {
      setError('You must agree to the terms and conditions.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const response = await api.post('/auth/register/', {
        first_name: firstName,
        last_name: lastName,
        email,  
        password,
        password2: confirmPassword,
        role: 'student',
      });
      
      // Save tokens
      if (response.data.tokens) {
        localStorage.setItem('access_token', response.data.tokens.access);
        localStorage.setItem('refresh_token', response.data.tokens.refresh);
      }
      
      // Save user data
      if (response.data.user) {
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }
      
      navigate('/input-details', {
        state: {
          firstName,
          lastName,
        },
      });
    } catch (err: any) {
      if (err.response && err.response.data) {
        const errorData = err.response.data;
        if (errorData.email) {
          setError(`Email: ${errorData.email[0]}`);
        } else if (errorData.password) {
          setError(`Password: ${errorData.password[0]}`);
        } else if (errorData.first_name) {
          setError(`First Name: ${errorData.first_name[0]}`);
        } else if (errorData.last_name) {
          setError(`Last Name: ${errorData.last_name[0]}`);
        } else if (typeof errorData.detail === 'string') {
          // e.g. "Request was throttled" after too many sign-up attempts
          setError(errorData.detail);
        } else {
          setError('Failed to sign up. Please try again.');
        }
      } else {
        setError('Failed to sign up. Please try again.');
      }
      console.error('Signup failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    setGoogleLoading(true);
    setError('');
    
    try {
      // Sign in with Google popup
      const result = await signInWithPopup(auth, googleProvider);
      
      // Get the ID token
      const idToken = await result.user.getIdToken();
      
      // Send to backend
      const response = await api.post('/auth/google/', {
        idToken: idToken
      });
      
      // Save tokens
      if (response.data.tokens) {
        localStorage.setItem('access_token', response.data.tokens.access);
        localStorage.setItem('refresh_token', response.data.tokens.refresh);
      }
      
      // Save user data
      if (response.data.user) {
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }
      
      // Existing accounts go straight to the dashboard
      if (response.data.is_new_user === false) {
        navigate('/dashboard');
        return;
      }

      // Navigate to input details with available name values
      navigate('/input-details', {
        state: {
          firstName: response.data?.user?.first_name || result.user.displayName?.split(' ')[0] || '',
          lastName: response.data?.user?.last_name || result.user.displayName?.split(' ').slice(1).join(' ') || '',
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

  const busy = loading || googleLoading;

  return (
    <AuthLayout
      active="signup"
      statement={<>Embark on your journey <span className="gradient-text">today.</span></>}
      note="Upload a grade sheet, take a five-question check, and see where your marks point."
      title="Get started"
      subtitle="Create your PathFinder account."
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        {error && <FormError message={error} />}

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Field
            id="signup-first-name"
            label="First name"
            autoComplete="given-name"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            required
            disabled={busy}
          />
          <Field
            id="signup-last-name"
            label="Last name"
            autoComplete="family-name"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            required
            disabled={busy}
          />
        </div>

        <Field
          id="signup-email"
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          disabled={busy}
        />

        <PasswordField
          id="signup-password"
          label="Password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          disabled={busy}
        />

        <PasswordField
          id="signup-confirm-password"
          label="Confirm password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
          disabled={busy}
        />

        <div className="flex items-start gap-3">
          <Checkbox
            id="terms"
            checked={agreeTerms}
            onCheckedChange={(checked) => setAgreeTerms(checked as boolean)}
            className="mt-0.5 border-foreground/50 data-[state=checked]:border-primary data-[state=checked]:bg-primary"
            disabled={busy}
          />
          <label htmlFor="terms" className="cursor-pointer text-sm text-secondary-foreground">
            I agree to the Terms &amp; Conditions
          </label>
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={busy || !agreeTerms}>
          {loading ? <><Spinner /> Signing up…</> : 'Sign up'}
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
          disabled={busy}
        >
          {googleLoading ? <><Spinner /> Signing in with Google…</> : <><GoogleLogo /> Continue with Google</>}
        </Button>
      </form>

      <p className="text-secondary-foreground">
        Already have an account?{' '}
        <Link to="/login" className="font-bold text-foreground underline decoration-pen underline-offset-4 hover:text-pen">
          Log in
        </Link>
      </p>
    </AuthLayout>
  );
};

export default Signup;
