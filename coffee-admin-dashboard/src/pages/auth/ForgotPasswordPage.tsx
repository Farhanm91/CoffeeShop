import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Loader2, Mail } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { FormField } from '../../components/ui/FormField';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { forgotPassword } = useAuth();
  const { showToast } = useToast();

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      await forgotPassword(email);
      showToast('Password reset email sent.');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Unable to send reset email.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-coffee-black p-6 text-coffee-cream">
      <Card className="w-full max-w-md">
        <Link className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-coffee-gold" to="/login">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to login
        </Link>
        <p className="text-sm font-bold text-coffee-gold">Account recovery</p>
        <h1 className="mt-2 text-2xl font-black">Forgot Password</h1>
        <p className="mt-2 text-sm leading-6 text-coffee-cream/60">
          Enter the email connected to your admin or staff account.
        </p>
        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <FormField label="Email" htmlFor="reset-email">
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-coffee-cream/40" />
              <input
                id="reset-email"
                className="h-11 w-full rounded-lg border border-white/10 bg-white/[0.04] pl-10 pr-3 text-sm text-coffee-cream outline-none transition focus:border-coffee-gold/60"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>
          </FormField>
          <Button
            className="w-full"
            type="submit"
            disabled={submitting}
            icon={submitting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : undefined}
          >
            {submitting ? 'Sending' : 'Send reset email'}
          </Button>
        </form>
      </Card>
    </div>
  );
}
