import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../../context/StoreContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { isValidEmail } from '../../utils/format.js';

function AuthCard({ eyebrow, title, subtitle, children, footer }) {
  return (
    <div className="min-h-screen bg-light-surface-container-low flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 sm:p-8 flex flex-col gap-5 shadow-sm">
        <div className="text-center flex flex-col items-center gap-2">
          <Link to="/home" className="inline-flex items-center gap-2 text-light-primary mb-1">
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">spa</span>
            <span className="font-headline text-headline-md tracking-wider uppercase leading-none">ROVAAN</span>
          </Link>
          <span className="font-label text-label-sm uppercase tracking-widest text-light-secondary">
            {eyebrow}
          </span>
          <h1 className="font-headline text-headline-lg text-light-on-surface mt-0.5">{title}</h1>
          <p className="font-body text-body-sm text-light-on-surface-variant">{subtitle}</p>
        </div>
        {children}
        {footer && (
          <div className="border-t border-light-outline-variant pt-4 text-center font-body text-body-sm text-light-on-surface-variant">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

export function LoginPage() {
  const { loginCustomer } = useStore();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!isValidEmail(email)) return setError('Please enter a valid email address.');
    if (!password) return setError('Please enter your password.');

    setLoading(true);
    try {
      await loginCustomer(email.trim(), password);
      showToast('Welcome back to ROVAAN.', 'success');
      navigate('/profile');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard
      eyebrow="ROVAAN Member"
      title="Sign In"
      subtitle="Sign in with your registered customer account."
      footer={
        <>
          New to ROVAAN?{' '}
          <Link to="/signup" className="text-light-primary font-label hover:underline">
            Create an Account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} autoComplete="off" noValidate className="flex flex-col gap-4">
        <div>
          <label className="block font-label text-label-sm mb-1">Email Address</label>
          <input
            type="email"
            name="customer-login-email"
            autoComplete="off"
            value={email}
            onChange={(e) => { setEmail(e.target.value); setError(''); }}
            placeholder="you@example.com"
            className="w-full rounded-lg border-light-outline-variant bg-light-surface focus:border-light-primary focus:ring-0"
          />
        </div>
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="font-label text-label-sm">Password</label>
            <Link to="/forgot-password" className="font-label text-label-sm text-light-primary hover:underline">
              Forgot password?
            </Link>
          </div>
          <input
            type="password"
            name="customer-login-password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => { setPassword(e.target.value); setError(''); }}
            placeholder="Enter your password"
            className="w-full rounded-lg border-light-outline-variant bg-light-surface focus:border-light-primary focus:ring-0"
          />
        </div>
        {error && (
          <div className="p-3 rounded-lg bg-light-error-container text-light-on-error-container font-body text-body-sm flex items-start gap-2">
            <span className="material-symbols-outlined text-title-sm mt-0.5 shrink-0" aria-hidden="true">error</span>
            <span>{error}</span>
          </div>
        )}
        <button
          type="submit"
          disabled={loading}
          className="btn-press w-full py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container disabled:opacity-60"
        >
          {loading ? 'Signing In…' : 'Sign In'}
        </button>
      </form>
    </AuthCard>
  );
}

export function SignupPage() {
  const { signupCustomer } = useStore();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.name.trim()) return setError('Full name is required.');
    if (!isValidEmail(form.email)) return setError('Please enter a valid email address.');
    if (form.password.length < 6) return setError('Password must be at least 6 characters.');
    if (form.password !== form.confirmPassword) return setError('Passwords do not match.');

    setLoading(true);
    try {
      await signupCustomer({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      showToast('Account created successfully!', 'success');
      navigate('/profile');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard
      eyebrow="Join the Atelier"
      title="Create Account"
      subtitle="Register to track your COD orders and save your delivery address."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="text-light-primary font-label hover:underline">
            Sign In
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} autoComplete="off" noValidate className="flex flex-col gap-4">
        <div>
          <label className="block font-label text-label-sm mb-1">Full Name</label>
          <input
            type="text"
            name="customer-signup-name"
            autoComplete="off"
            value={form.name}
            onChange={(e) => { setForm({ ...form, name: e.target.value }); setError(''); }}
            placeholder="Your full name"
            className="w-full rounded-lg border-light-outline-variant bg-light-surface focus:border-light-primary focus:ring-0"
          />
        </div>
        <div>
          <label className="block font-label text-label-sm mb-1">Email Address</label>
          <input
            type="email"
            name="customer-signup-email"
            autoComplete="off"
            value={form.email}
            onChange={(e) => { setForm({ ...form, email: e.target.value }); setError(''); }}
            placeholder="you@example.com"
            className="w-full rounded-lg border-light-outline-variant bg-light-surface focus:border-light-primary focus:ring-0"
          />
        </div>
        <div>
          <label className="block font-label text-label-sm mb-1">Password</label>
          <input
            type="password"
            name="customer-signup-password"
            autoComplete="new-password"
            value={form.password}
            onChange={(e) => { setForm({ ...form, password: e.target.value }); setError(''); }}
            placeholder="Minimum 6 characters"
            className="w-full rounded-lg border-light-outline-variant bg-light-surface focus:border-light-primary focus:ring-0"
          />
        </div>
        <div>
          <label className="block font-label text-label-sm mb-1">Confirm Password</label>
          <input
            type="password"
            name="customer-signup-confirm"
            autoComplete="new-password"
            value={form.confirmPassword}
            onChange={(e) => { setForm({ ...form, confirmPassword: e.target.value }); setError(''); }}
            placeholder="Re-enter your password"
            className="w-full rounded-lg border-light-outline-variant bg-light-surface focus:border-light-primary focus:ring-0"
          />
        </div>
        {error && (
          <div className="p-3 rounded-lg bg-light-error-container text-light-on-error-container font-body text-body-sm flex items-start gap-2">
            <span className="material-symbols-outlined text-title-sm mt-0.5 shrink-0" aria-hidden="true">error</span>
            <span>{error}</span>
          </div>
        )}
        <button
          type="submit"
          disabled={loading}
          className="btn-press w-full py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container disabled:opacity-60"
        >
          {loading ? 'Creating Account…' : 'Create Account'}
        </button>
      </form>
    </AuthCard>
  );
}

export function ForgotPasswordPage() {
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isValidEmail(email)) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }
    setSent(true);
    showToast('If this email is registered, recovery instructions will be sent.', 'info');
  };

  return (
    <AuthCard
      eyebrow="Account Recovery"
      title="Forgot Password"
      subtitle="Enter your registered email address."
      footer={<Link to="/login" className="text-light-primary font-label hover:underline">Back to Sign In</Link>}
    >
      {sent ? (
        <div className="p-4 rounded-xl bg-success-container text-on-success-container text-center">
          <p className="font-body text-body-sm">
            Please contact our concierge if you need immediate assistance resetting access for <strong>{email}</strong>.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-lg border-light-outline-variant bg-light-surface focus:border-light-primary focus:ring-0"
          />
          <button
            type="submit"
            className="btn-press w-full py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg"
          >
            Request Reset
          </button>
        </form>
      )}
    </AuthCard>
  );
}

export function ResetPasswordPage() {
  return (
    <AuthCard
      eyebrow="Account Security"
      title="Reset Password"
      subtitle="Please contact ROVAAN concierge to verify your identity before resetting your password."
      footer={<Link to="/login" className="text-light-primary font-label hover:underline">Back to Sign In</Link>}
    >
      <Link
        to="/contact"
        className="btn-press w-full py-3 rounded-full bg-light-primary text-light-on-primary text-center font-label text-label-md"
      >
        Contact Concierge
      </Link>
    </AuthCard>
  );
}
