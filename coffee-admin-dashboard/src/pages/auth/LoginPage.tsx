import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Coffee, Loader2, Lock, LogIn, Mail } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { FormField } from '../../components/ui/FormField';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { isFirebaseConfigured } from '../../config/firebase';

const isDashboardAuthDisabled = import.meta.env.VITE_DISABLE_AUTH === 'true';

export function LoginPage() {
  const [email, setEmail] = useState('admin@coffee.local');
  const [password, setPassword] = useState('admin123');
  const [remember, setRemember] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const { currentUser, login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname ?? '/';

  if (currentUser) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      await login({ email, password, remember });
      showToast('Welcome back to the admin dashboard.');
      navigate(from, { replace: true });
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Unable to sign in.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen bg-coffee-black text-coffee-cream lg:grid-cols-[1.05fr_0.95fr]">
      <section className="flex min-h-[45vh] flex-col justify-between border-b border-white/10 bg-[linear-gradient(135deg,#0C0F14,#141921_52%,#0C0F14)] p-6 lg:min-h-screen lg:border-b-0 lg:border-r lg:p-10">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-coffee-gold text-coffee-black shadow-gold">
            <Coffee className="h-7 w-7" aria-hidden="true" />
          </span>
          <div>
            <p className="text-lg font-black">Coffee House Reserve</p>
            <p className="text-sm font-semibold text-coffee-gold">Admin operations</p>
          </div>
        </div>

        <div className="max-w-xl py-12">
          <p className="text-sm font-bold uppercase text-coffee-gold">Premium control room</p>
          <h1 className="mt-4 text-4xl font-black text-coffee-cream md:text-6xl">
            Live orders, payments, menu, and staff controls.
          </h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-coffee-cream/70">
            A dark gold dashboard shaped from your mobile app palette and ready for Firebase data.
          </p>
        </div>

        <div className="grid gap-3 text-sm text-coffee-cream/70 sm:grid-cols-3">
          <div className="rounded-lg border border-white/10 bg-white/[0.04] p-4">
            <p className="text-2xl font-black text-coffee-gold">Real time</p>
            <p>Firestore live order updates</p>
          </div>
          <div className="rounded-lg border border-white/10 bg-white/[0.04] p-4">
            <p className="text-2xl font-black text-coffee-gold">RBAC</p>
            <p>Admin and staff protected routes</p>
          </div>
          <div className="rounded-lg border border-white/10 bg-white/[0.04] p-4">
            <p className="text-2xl font-black text-coffee-gold">FCM</p>
            <p>Notification setup included</p>
          </div>
        </div>
      </section>

      <section className="flex items-center justify-center p-6">
        <Card className="w-full max-w-md">
          <div>
            <p className="text-sm font-bold text-coffee-gold">Secure sign in</p>
            <h2 className="mt-2 text-2xl font-black text-coffee-cream">Admin Login</h2>
            <p className="mt-2 text-sm text-coffee-cream/60">
              {isDashboardAuthDisabled
                ? 'Temporary local admin mode is active. No email or password is required.'
                : isFirebaseConfigured
                ? 'Use a Firebase Auth admin or staff account.'
                : 'Mock mode is active until Firebase env values are added.'}
            </p>
          </div>

          <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
            {isDashboardAuthDisabled ? (
              <div className="rounded-lg border border-coffee-gold/30 bg-coffee-gold/10 p-4 text-sm leading-6 text-coffee-cream/75">
                This dashboard is unlocked locally for development. Turn off
                <span className="font-semibold text-coffee-gold"> VITE_DISABLE_AUTH</span> when you want Firebase login back.
              </div>
            ) : (
              <>
                <FormField label="Email" htmlFor="email">
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-coffee-cream/40" />
                    <input
                      id="email"
                      className="h-11 w-full rounded-lg border border-white/10 bg-white/[0.04] pl-10 pr-3 text-sm text-coffee-cream outline-none transition placeholder:text-coffee-cream/35 focus:border-coffee-gold/60"
                      type="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      required
                    />
                  </div>
                </FormField>

                <FormField label="Password" htmlFor="password">
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-coffee-cream/40" />
                    <input
                      id="password"
                      className="h-11 w-full rounded-lg border border-white/10 bg-white/[0.04] pl-10 pr-3 text-sm text-coffee-cream outline-none transition placeholder:text-coffee-cream/35 focus:border-coffee-gold/60"
                      type="password"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      minLength={6}
                      required
                    />
                  </div>
                </FormField>

                <div className="flex items-center justify-between gap-3 text-sm">
                  <label className="inline-flex items-center gap-2 text-coffee-cream/70">
                    <input
                      className="h-4 w-4 accent-coffee-gold"
                      type="checkbox"
                      checked={remember}
                      onChange={(event) => setRemember(event.target.checked)}
                    />
                    Remember me
                  </label>
                  <Link className="font-semibold text-coffee-gold hover:text-[#e5b44e]" to="/forgot-password">
                    Forgot password?
                  </Link>
                </div>
              </>
            )}

            <Button
              className="w-full"
              type="submit"
              icon={
                submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : isDashboardAuthDisabled ? (
                  <LogIn className="h-4 w-4" aria-hidden="true" />
                ) : undefined
              }
              disabled={submitting}
            >
              {submitting ? 'Opening dashboard' : isDashboardAuthDisabled ? 'Enter Dashboard' : 'Sign in'}
            </Button>
          </form>
        </Card>
      </section>
    </div>
  );
}
