import { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import { LoginForm } from './components/LoginForm';
import { RegisterForm } from './components/RegisterForm';
import { ForgotPasswordForm } from './components/ForgotPasswordForm';
import { ResetPasswordForm } from './components/ResetPasswordForm';
import { AdminLogin } from './components/AdminLogin';
import { AdminDashboard } from './components/AdminDashboard';
import { AdminCourseManagement } from './components/AdminCourseManagement';
import { AdminMemberArea } from './components/AdminMemberArea';
import { AdminPaymentManagement } from './components/AdminPaymentManagement';
import { Dashboard } from './components/Dashboard';
import { MyCourses } from './components/MyCourses';
import { CoursePlayer } from './components/CoursePlayer';
import { projectId, publicAnonKey } from './utils/supabase/info';
import { GraduationCap, Shield } from 'lucide-react';
import { Button } from './components/ui/button';

type AuthView = 'login' | 'register' | 'forgot' | 'reset' | 'admin-login';
type AppView = 'auth' | 'dashboard' | 'courses' | 'player' | 'admin-dashboard' | 'admin-courses' | 'admin-members' | 'admin-payments';

interface Course {
  id: string;
  title: string;
  instructor: string;
  thumbnail: string;
  lessons: Array<{
    title: string;
    youtubeUrl: string;
    description: string;
  }>;
}

export default function App() {
  const [authView, setAuthView] = useState<AuthView>('login');
  const [appView, setAppView] = useState<AppView>('auth');
  const [authError, setAuthError] = useState('');
  const [accessToken, setAccessToken] = useState('');
  const [userName, setUserName] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);

  const supabase = createClient(
    `https://${projectId}.supabase.co`,
    publicAnonKey
  );

  // Check for existing session on mount
  useEffect(() => {
    const checkSession = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        if (session?.access_token && !error) {
          setAccessToken(session.access_token);
          setUserName(session.user.user_metadata?.name || 'User');
          const adminRole = session.user.user_metadata?.role === 'admin';
          setIsAdmin(adminRole);
          setAppView(adminRole ? 'admin-dashboard' : 'dashboard');
        }
      } catch (err) {
        console.error('Error checking session:', err);
      } finally {
        setLoading(false);
      }
    };

    checkSession();
  }, []);

  const handleLogin = async (email: string, password: string) => {
    try {
      setAuthError('');
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setAuthError(error.message);
        return;
      }

      if (data.session) {
        setAccessToken(data.session.access_token);
        setUserName(data.user.user_metadata?.name || 'User');
        setIsAdmin(false);
        setAppView('dashboard');
      }
    } catch (err) {
      console.error('Login error:', err);
      setAuthError('Terjadi kesalahan saat login');
    }
  };

  const handleAdminLogin = async (email: string, password: string) => {
    try {
      setAuthError('');
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setAuthError(error.message);
        return;
      }

      if (data.session) {
        // Check if user is admin
        if (data.user.user_metadata?.role !== 'admin') {
          setAuthError('Akun ini bukan admin. Silakan login sebagai user biasa.');
          await supabase.auth.signOut();
          return;
        }

        setAccessToken(data.session.access_token);
        setUserName(data.user.user_metadata?.name || 'Admin');
        setIsAdmin(true);
        setAppView('admin-dashboard');
      }
    } catch (err) {
      console.error('Admin login error:', err);
      setAuthError('Terjadi kesalahan saat login');
    }
  };

  const handleRegister = async (name: string, email: string, password: string) => {
    try {
      setAuthError('');
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-f75a8938/signup`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({ email, password, name }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setAuthError(data.error || 'Gagal membuat akun');
        return;
      }

      // Auto login after registration
      await handleLogin(email, password);
    } catch (err) {
      console.error('Registration error:', err);
      setAuthError('Terjadi kesalahan saat mendaftar');
    }
  };

  const handleForgotPassword = async (email: string) => {
    try {
      setAuthError('');
      setResetEmail(email);
      setAuthView('reset');
    } catch (err) {
      console.error('Forgot password error:', err);
      setAuthError('Terjadi kesalahan');
    }
  };

  const handleResetPassword = async (newPassword: string) => {
    try {
      setAuthError('');
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-f75a8938/reset-password`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({ email: resetEmail, newPassword }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setAuthError(data.error || 'Gagal mereset password');
        return;
      }

      // Show success and redirect to login
      alert('Password berhasil direset! Silakan login dengan password baru.');
      setAuthView('login');
      setResetEmail('');
    } catch (err) {
      console.error('Reset password error:', err);
      setAuthError('Terjadi kesalahan saat mereset password');
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setAccessToken('');
    setUserName('');
    setIsAdmin(false);
    setAppView('auth');
    setAuthView('login');
    setSelectedCourse(null);
  };

  const handleAccessCourse = (course: Course) => {
    setSelectedCourse(course);
    setAppView('player');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (appView === 'auth') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-2 mb-4">
              {authView === 'admin-login' ? (
                <Shield className="w-12 h-12 text-orange-600" />
              ) : (
                <GraduationCap className="w-12 h-12 text-blue-600" />
              )}
              <h1 className="text-4xl">ZyfaTech</h1>
            </div>
            <p className="text-xl text-gray-600">Platform Kursus Online</p>
          </div>

          {authView === 'login' && (
            <>
              <LoginForm
                onLogin={handleLogin}
                onSwitchToRegister={() => {
                  setAuthView('register');
                  setAuthError('');
                }}
                onSwitchToForgot={() => {
                  setAuthView('forgot');
                  setAuthError('');
                }}
                error={authError}
              />
              <div className="mt-4 text-center">
                <Button
                  variant="ghost"
                  onClick={() => {
                    setAuthView('admin-login');
                    setAuthError('');
                  }}
                  className="text-sm text-orange-600 hover:text-orange-700"
                >
                  <Shield className="w-4 h-4 mr-2" />
                  Login sebagai Admin
                </Button>
              </div>
            </>
          )}

          {authView === 'admin-login' && (
            <AdminLogin
              onLogin={handleAdminLogin}
              onBackToUserLogin={() => {
                setAuthView('login');
                setAuthError('');
              }}
              error={authError}
            />
          )}

          {authView === 'register' && (
            <RegisterForm
              onRegister={handleRegister}
              onSwitchToLogin={() => {
                setAuthView('login');
                setAuthError('');
              }}
              error={authError}
            />
          )}

          {authView === 'forgot' && (
            <ForgotPasswordForm
              onForgotPassword={handleForgotPassword}
              onSwitchToLogin={() => {
                setAuthView('login');
                setAuthError('');
              }}
              error={authError}
            />
          )}

          {authView === 'reset' && (
            <ResetPasswordForm
              email={resetEmail}
              onResetPassword={handleResetPassword}
              onSwitchToLogin={() => {
                setAuthView('login');
                setAuthError('');
                setResetEmail('');
              }}
              error={authError}
            />
          )}
        </div>
      </div>
    );
  }

  // Admin Views
  if (isAdmin) {
    if (appView === 'admin-dashboard') {
      return (
        <AdminDashboard
          onNavigateToCourses={() => setAppView('admin-courses')}
          onNavigateToMembers={() => setAppView('admin-members')}
          onNavigateToPayments={() => setAppView('admin-payments')}
          onLogout={handleLogout}
        />
      );
    }

    if (appView === 'admin-courses') {
      return (
        <AdminCourseManagement
          accessToken={accessToken}
          onBackToDashboard={() => setAppView('admin-dashboard')}
          onLogout={handleLogout}
        />
      );
    }

    if (appView === 'admin-members') {
      return (
        <AdminMemberArea
          accessToken={accessToken}
          onBackToDashboard={() => setAppView('admin-dashboard')}
          onLogout={handleLogout}
        />
      );
    }

    if (appView === 'admin-payments') {
      return (
        <AdminPaymentManagement
          accessToken={accessToken}
          onBackToDashboard={() => setAppView('admin-dashboard')}
          onLogout={handleLogout}
        />
      );
    }
  }

  // User Views
  if (appView === 'dashboard') {
    return (
      <Dashboard
        userName={userName}
        onNavigateToCourses={() => setAppView('courses')}
        onLogout={handleLogout}
      />
    );
  }

  if (appView === 'courses') {
    return (
      <MyCourses
        accessToken={accessToken}
        onAccessCourse={handleAccessCourse}
        onBackToDashboard={() => setAppView('dashboard')}
        onLogout={handleLogout}
      />
    );
  }

  if (appView === 'player' && selectedCourse) {
    return (
      <CoursePlayer
        course={selectedCourse}
        accessToken={accessToken}
        onBackToCourses={() => {
          setAppView('courses');
          setSelectedCourse(null);
        }}
        onLogout={handleLogout}
      />
    );
  }

  return null;
}