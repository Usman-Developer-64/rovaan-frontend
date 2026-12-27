import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import GoogleAuthButton from '../../components/GoogleAuthButton.jsx';
import { useStore } from '../../context/StoreContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { isValidEmail } from '../../utils/format.js';

function SplitAuthLayout({ activeTab = null, icon = null, title, subtitle, children, footer }) {
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-light-surface">
      {/* Left Branding Panel — matches Stitch reference design */}
      <div className="relative overflow-hidden bg-[#012D1D] text-white min-h-[260px] sm:min-h-[300px] lg:min-h-screen flex flex-col justify-between p-6 sm:p-10 lg:p-12">
        <img
          src="/images/auth-hero.png"
          alt="ROVAAN botanical perfume bottle"
          className="absolute inset-0 w-full h-full object-cover opacity-55"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(1,45,29,0.72) 0%, rgba(1,45,29,0.42) 48%, rgba(1,45,29,0.88) 100%)',
          }}
        />

        {/* Top bar */}
        <div className="relative z-10 flex items-center justify-between gap-4">
          <Link to="/home" className="inline-flex items-center gap-2 text-white">
            <span className="material-symbols-outlined text-headline-sm sm:text-headline-md" aria-hidden="true">
              spa
            </span>
            <span className="font-headline text-headline-sm sm:text-headline-md tracking-[0.18em] uppercase leading-none">
              ROVAAN
            </span>
          </Link>
          <Link
            to="/home"
            className="font-label text-label-sm sm:text-label-md text-white/90 hover:text-white transition-colors"
          >
            Return to Storefront
          </Link>
        </div>

        {/* Bottom headline & trust row */}
        <div className="relative z-10 max-w-md pt-10 lg:pt-0">
          <h2 className="font-headline text-display-md-mobile sm:text-display-md lg:text-display-lg text-white leading-tight">
            Welcome to ROVAAN
          </h2>
          <p className="font-body text-body-md sm:text-body-lg text-white/85 mt-3">
            Discover premium fragrances crafted for every mood and occasion.
          </p>

          <div className="mt-6 pt-5 border-t border-white/20 hidden sm:flex flex-wrap items-center gap-x-6 gap-y-2 text-body-sm text-white/90">
            <span className="inline-flex items-center gap-1.5">
              <span className="material-symbols-outlined text-title-sm text-[#F6BB87]" aria-hidden="true">local_shipping</span>
              Free Delivery
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="material-symbols-outlined text-title-sm text-[#F6BB87]" aria-hidden="true">verified</span>
              100% Original
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="material-symbols-outlined text-title-sm text-[#F6BB87]" aria-hidden="true">assignment_return</span>
              Easy Returns
            </span>
          </div>
        </div>
      </div>

      {/* Right Authentication Form Panel */}
      <div className="bg-[#FBF9F5] flex items-center justify-center p-5 sm:p-8 lg:p-12">
        <div className="w-full max-w-[440px] bg-white border border-[#C1C8C2] rounded-2xl p-6 sm:p-8 flex flex-col gap-5">
          {/* Card Brand Mark */}
          <div className="text-center flex flex-col items-center gap-1">
            <Link to="/home" className="inline-flex items-center gap-2 text-[#012D1D]">
              <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">spa</span>
              <span className="font-headline text-headline-md tracking-[0.16em] uppercase leading-none">
                ROVAAN
              </span>
            </Link>
            <span className="font-label text-[11px] tracking-[0.22em] uppercase text-[#414844]">
              Perfume Store
            </span>
          </div>

          {/* Login / Sign Up Pill Toggle */}
          {activeTab && (
            <div className="grid grid-cols-2 p-1 rounded-full border border-[#C1C8C2] bg-[#FBF9F5]">
              <Link
                to="/login"
                className={`py-2 rounded-full text-center font-label text-label-md transition-colors ${
                  activeTab === 'login'
                    ? 'bg-[#012D1D] text-white'
                    : 'text-[#414844] hover:text-[#012D1D]'
                }`}
              >
                Login
              </Link>
              <Link
                to="/signup"
                className={`py-2 rounded-full text-center font-label text-label-md transition-colors ${
                  activeTab === 'signup'
                    ? 'bg-[#012D1D] text-white'
                    : 'text-[#414844] hover:text-[#012D1D]'
                }`}
              >
                Sign Up
              </Link>
            </div>
          )}

          {/* Optional Circular Icon (Forgot / Reset) */}
          {icon && (
            <div className="flex justify-center">
              <span className="w-11 h-11 rounded-full bg-[#EFEEEA] text-[#012D1D] inline-flex items-center justify-center">
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  {icon}
                </span>
              </span>
            </div>
          )}

          {/* Heading & Subtitle */}
          <div className="text-center">
            <h1 className="font-headline text-headline-lg text-[#1B1C1A] leading-tight">
              {title}
            </h1>
            <p className="font-body text-body-sm text-[#414844] mt-1.5 max-w-xs mx-auto">
              {subtitle}
            </p>
          </div>

          {children}

          {footer && (
            <div className="text-center font-body text-body-sm text-[#414844] pt-1">
              {footer}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function OrDivider() {
  return (
    <div className="flex items-center gap-3 my-0.5">
      <span className="flex-1 h-px bg-[#DDE4DE]" />
      <span className="font-label text-[11px] uppercase tracking-widest text-[#717973]">or</span>
      <span className="flex-1 h-px bg-[#DDE4DE]" />
    </div>
  );
}

export function LoginPage() {
  const { loginCustomer, loginCustomerWithGoogle } = useStore();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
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
      navigate('/home', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleCredential = async (credential) => {
    setError('');
    setLoading(true);
    try {
      await loginCustomerWithGoogle(credential);
      showToast('Signed in with Google successfully.', 'success');
      navigate('/home', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SplitAuthLayout
      activeTab="login"
      title="Welcome Back"
      subtitle="Sign in to access your saved scents, wishlist, and COD orders."
      footer={
        <>
          Don&apos;t have an account?{' '}
          <Link to="/signup" className="text-[#012D1D] font-bold hover:underline">
            Sign Up
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} autoComplete="off" noValidate className="flex flex-col gap-4">
        <div>
          <label className="block font-label text-label-sm text-[#1B1C1A] mb-1.5">Email Address</label>
          <input
            type="email"
            name="customer-login-email"
            autoComplete="off"
            value={email}
            onChange={(e) => { setEmail(e.target.value); setError(''); }}
            placeholder="Enter your email address"
            className="w-full rounded-lg border-[#C1C8C2] bg-white px-3.5 py-2.5 font-body text-body-md focus:border-[#012D1D] focus:ring-0"
          />
        </div>
        <div>
          <label className="block font-label text-label-sm text-[#1B1C1A] mb-1.5">Password</label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              name="customer-login-password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => { setPassword(e.target.value); setError(''); }}
              placeholder="Enter your password"
              className="w-full pr-11 rounded-lg border-[#C1C8C2] bg-white px-3.5 py-2.5 font-body text-body-md focus:border-[#012D1D] focus:ring-0"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#414844] hover:text-[#012D1D]"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {showPassword ? 'visibility_off' : 'visibility'}
              </span>
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between text-body-sm">
          <label className="inline-flex items-center gap-2 cursor-pointer text-[#414844]">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="rounded border-[#C1C8C2] text-[#012D1D] focus:ring-[#012D1D]"
            />
            <span>Remember Me</span>
          </label>
          <Link to="/forgot-password" className="font-label text-label-sm text-[#012D1D] hover:underline">
            Forgot Password?
          </Link>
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
          className="btn-press w-full py-3 rounded-full bg-[#012D1D] text-white font-label text-label-lg hover:bg-[#1B4332] disabled:opacity-60"
        >
          {loading ? 'Signing In…' : 'Login'}
        </button>

        <OrDivider />

        <GoogleAuthButton
          text="signin_with"
          label="Sign in with Google"
          disabled={loading}
          onCredential={handleGoogleCredential}
          onError={(msg) => setError(msg)}
        />
      </form>
    </SplitAuthLayout>
  );
}

export function SignupPage() {
  const { signupCustomer, loginCustomerWithGoogle } = useStore();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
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
        phone: form.phone.trim(),
        password: form.password,
      });
      showToast('Account created successfully!', 'success');
      navigate('/home', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleCredential = async (credential) => {
    setError('');
    setLoading(true);
    try {
      await loginCustomerWithGoogle(credential);
      showToast('Signed in with Google successfully.', 'success');
      navigate('/home', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SplitAuthLayout
      activeTab="signup"
      title="Create Your Account"
      subtitle="Join ROVAAN to save favorite scents and track COD orders."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="text-[#012D1D] font-bold hover:underline">
            Login
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} autoComplete="off" noValidate className="flex flex-col gap-3.5">
        <div>
          <label className="block font-label text-label-sm text-[#1B1C1A] mb-1">Full Name</label>
          <input
            type="text"
            name="customer-signup-name"
            autoComplete="off"
            value={form.name}
            onChange={(e) => { setForm({ ...form, name: e.target.value }); setError(''); }}
            placeholder="Enter your full name"
            className="w-full rounded-lg border-[#C1C8C2] bg-white px-3.5 py-2.5 font-body text-body-md focus:border-[#012D1D] focus:ring-0"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-label text-label-sm text-[#1B1C1A] mb-1">Email Address</label>
            <input
              type="email"
              name="customer-signup-email"
              autoComplete="off"
              value={form.email}
              onChange={(e) => { setForm({ ...form, email: e.target.value }); setError(''); }}
              placeholder="you@example.com"
              className="w-full rounded-lg border-[#C1C8C2] bg-white px-3.5 py-2.5 font-body text-body-md focus:border-[#012D1D] focus:ring-0"
            />
          </div>
          <div>
            <label className="block font-label text-label-sm text-[#1B1C1A] mb-1">Contact Number</label>
            <input
              type="tel"
              name="customer-signup-phone"
              autoComplete="off"
              value={form.phone}
              onChange={(e) => { setForm({ ...form, phone: e.target.value }); setError(''); }}
              placeholder="03XX-XXXXXXX"
              className="w-full rounded-lg border-[#C1C8C2] bg-white px-3.5 py-2.5 font-body text-body-md focus:border-[#012D1D] focus:ring-0"
            />
          </div>
        </div>

        <div>
          <label className="block font-label text-label-sm text-[#1B1C1A] mb-1">Password</label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              name="customer-signup-password"
              autoComplete="new-password"
              value={form.password}
              onChange={(e) => { setForm({ ...form, password: e.target.value }); setError(''); }}
              placeholder="Minimum 6 characters"
              className="w-full pr-11 rounded-lg border-[#C1C8C2] bg-white px-3.5 py-2.5 font-body text-body-md focus:border-[#012D1D] focus:ring-0"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#414844] hover:text-[#012D1D]"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {showPassword ? 'visibility_off' : 'visibility'}
              </span>
            </button>
          </div>
        </div>

        <div>
          <label className="block font-label text-label-sm text-[#1B1C1A] mb-1">Confirm Password</label>
          <div className="relative">
            <input
              type={showConfirm ? 'text' : 'password'}
              name="customer-signup-confirm"
              autoComplete="new-password"
              value={form.confirmPassword}
              onChange={(e) => { setForm({ ...form, confirmPassword: e.target.value }); setError(''); }}
              placeholder="Re-enter your password"
              className="w-full pr-11 rounded-lg border-[#C1C8C2] bg-white px-3.5 py-2.5 font-body text-body-md focus:border-[#012D1D] focus:ring-0"
            />
            <button
              type="button"
              onClick={() => setShowConfirm((v) => !v)}
              aria-label={showConfirm ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#414844] hover:text-[#012D1D]"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {showConfirm ? 'visibility_off' : 'visibility'}
              </span>
            </button>
          </div>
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
          className="btn-press w-full py-3 rounded-full bg-[#012D1D] text-white font-label text-label-lg hover:bg-[#1B4332] disabled:opacity-60 mt-1"
        >
          {loading ? 'Creating Account…' : 'Create Account'}
        </button>

        <OrDivider />

        <GoogleAuthButton
          text="continue_with"
          label="Continue with Google"
          disabled={loading}
          onCredential={handleGoogleCredential}
          onError={(msg) => setError(msg)}
        />
      </form>
    </SplitAuthLayout>
  );
}

export function ForgotPasswordPage() {
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    setSent(true);
    showToast('If this email is registered, recovery instructions will be sent.', 'info');
  };

  return (
    <SplitAuthLayout
      icon="lock_reset"
      title="Forgot Your Password?"
      subtitle="Enter your registered email address below to continue to the password reset step."
      footer={
        <Link to="/login" className="inline-flex items-center gap-1 font-label text-label-sm text-[#012D1D] hover:underline">
          <span className="material-symbols-outlined text-body-md" aria-hidden="true">arrow_back</span>
          Back to Login
        </Link>
      }
    >
      {sent ? (
        <div className="p-4 rounded-xl bg-success-container text-on-success-container text-center font-body text-body-sm">
          If an account exists for <strong>{email}</strong>, please contact our concierge for secure password recovery assistance.
        </div>
      ) : (
        <form onSubmit={handleSubmit} autoComplete="off" noValidate className="flex flex-col gap-4">
          <div>
            <label className="block font-label text-label-sm text-[#1B1C1A] mb-1.5">Email Address</label>
            <input
              type="email"
              name="customer-forgot-email"
              autoComplete="off"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setError(''); }}
              placeholder="Enter your email address"
              className="w-full rounded-lg border-[#C1C8C2] bg-white px-3.5 py-2.5 font-body text-body-md focus:border-[#012D1D] focus:ring-0"
            />
          </div>
          {error && (
            <div className="p-3 rounded-lg bg-light-error-container text-light-on-error-container font-body text-body-sm">
              {error}
            </div>
          )}
          <button
            type="submit"
            className="btn-press w-full py-3 rounded-full bg-[#012D1D] text-white font-label text-label-lg hover:bg-[#1B4332]"
          >
            Send Reset Link
          </button>
        </form>
      )}
    </SplitAuthLayout>
  );
}

export function ResetPasswordPage() {
  return (
    <SplitAuthLayout
      icon="shield"
      title="Reset Your Password"
      subtitle="Please contact our atelier concierge to verify your identity before resetting your password."
      footer={
        <Link to="/login" className="inline-flex items-center gap-1 font-label text-label-sm text-[#012D1D] hover:underline">
          <span className="material-symbols-outlined text-body-md" aria-hidden="true">arrow_back</span>
          Back to Login
        </Link>
      }
    >
      <Link
        to="/contact"
        className="btn-press w-full py-3 rounded-full bg-[#012D1D] text-white text-center font-label text-label-lg hover:bg-[#1B4332]"
      >
        Contact Concierge
      </Link>
    </SplitAuthLayout>
  );
}
