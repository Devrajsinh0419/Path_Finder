import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '@/lib/api';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { PenTick } from '@/components/PenMarks';
import { toast } from '@/components/ui/use-toast';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ProfileModal({ isOpen, onClose }: ProfileModalProps) {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setLoading(true); 
      fetchProfile();
    }
  }, [isOpen]); 

  const fetchProfile = async () => {
    try {
      const response = await api.get('/accounts/profile/');
      setProfile(response.data);
    } catch (error) {
      console.error('Error fetching profile:', error);
      toast({
        title: 'Error',
        description: 'Failed to load profile',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setLoggingOut(true);
    
    // Clear all stored data
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
    
    // Show success message
    toast({
      title: 'Logged out successfully',
      description: 'You have been logged out of your account',
    });
    
    // Close modal and redirect to login
    onClose();
    setTimeout(() => {
      navigate('/login');
    }, 500);
  };

  if (loading) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogTitle className="sr-only">Your profile</DialogTitle>
          <div className="flex items-center justify-center py-8" role="status">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-foreground/20 border-t-foreground" />
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  if (!profile) return null;

  const getInitials = () => {
    if (profile.user.first_name && profile.user.last_name) {
      return `${profile.user.first_name[0]}${profile.user.last_name[0]}`.toUpperCase();
    }
    return profile.user.email[0].toUpperCase();
  };

  const rows: Array<{ label: string; value?: string | number | null }> = [
    { label: 'Email address', value: profile.user.email },
    { label: 'Full name', value: profile.profile.full_name },
    { label: 'Enrollment number', value: profile.profile.enrollment_no },
    { label: 'Institute', value: profile.profile.college_name },
    {
      label: 'Current semester',
      value: profile.profile.current_semester ? `Semester ${profile.profile.current_semester}` : null,
    },
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-h-[90vh] overflow-y-auto bg-background sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="text-3xl">Your profile</DialogTitle>
          <DialogDescription>View and manage your account information.</DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-6 py-2">
          <div className="flex items-center gap-4 border-b border-border pb-5">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-primary font-display text-2xl font-semibold text-primary-foreground">
              {getInitials()}
            </div>
            <div>
              <p className="font-display text-2xl leading-tight">
                {profile.user.first_name} {profile.user.last_name}
              </p>
              <p className="text-sm capitalize text-muted-foreground">{profile.user.role}</p>
            </div>
          </div>

          <dl className="flex flex-col">
            {rows
              .filter((row) => row.value)
              .map((row) => (
                <div key={row.label} className="grid grid-cols-1 gap-1 border-b border-border py-3 sm:grid-cols-[11rem_1fr] sm:gap-4">
                  <dt className="text-sm font-bold text-muted-foreground">{row.label}</dt>
                  <dd className="break-words">{row.value}</dd>
                </div>
              ))}
          </dl>

          <p className="flex items-center gap-2 text-sm">
            {profile.profile.is_completed ? (
              <><PenTick className="h-4 w-4" /> Profile complete</>
            ) : (
              <span className="font-bold text-pen">Profile incomplete</span>
            )}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 border-t border-border pt-4">
          <Button
            variant="outline"
            onClick={() => {
              onClose();
              navigate('/input-details');
            }}
          >
            Edit profile
          </Button>
          <Button variant="destructive" onClick={() => setShowLogoutConfirm(true)}>
            Log out
          </Button>
        </div>

        {/* Logout confirmation */}
        {showLogoutConfirm && (
          <div className="absolute inset-0 flex items-center justify-center rounded-lg bg-background/85">
            <div className="mx-4 flex max-w-sm flex-col gap-4 border border-border bg-card p-6">
              <h3 className="text-2xl">Log out?</h3>
              <p className="text-secondary-foreground">Are you sure you want to log out?</p>
              <div className="flex gap-3">
                <Button variant="outline" className="flex-1" onClick={() => setShowLogoutConfirm(false)}>
                  Cancel
                </Button>
                <Button variant="destructive" className="flex-1" onClick={handleLogout} disabled={loggingOut}>
                  {loggingOut ? 'Logging out…' : 'Log out'}
                </Button>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
