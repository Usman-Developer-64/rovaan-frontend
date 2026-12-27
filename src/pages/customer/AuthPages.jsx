import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import GoogleAuthButton from '../../components/GoogleAuthButton.jsx';
import { useStore } from '../../context/StoreContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { apiRequest } from '../../utils/api.js';
import { isValidEmail } from '../../utils/format.js';

function SplitAuthLayout({ activeTab = null, icon = null, title, subtitle, children, footer }) {
  return (
    <div className="min-h-[100dvh] lg:h-[100dvh] w-full overflow-x-hidden grid grid-cols-1 lg:grid-cols-2 bg-[#FBF9F5]">
      {/* Left Branding Panel — Desktop ONLY (matches Stitch Desktop & Tablet references) */}
      <div className="hidden lg:flex relative overflow-hidden bg-[#012D1D] text-white h-full flex-col justify-between p-10 xl:p-12">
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
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              spa
            </span>
            <span className="font-headline text-headline-md tracking-[0.18em] uppercase leading-none">
              ROVAAN
            </span>
          </Link>
        </div>

        {/* Bottom headline & trust row */}
        <div className="relative z-10 max-w-md">
          <h2 className="font-headline text-display-md xl:text-display-lg text-white leading-tight">
            Welcome to ROVAAN
          </h2>
          <p className="font-body text-body-lg text-white/85 mt-2.5">
            Discover premium fragrances crafted for every mood and occasion.
          </p>

          <div className="mt-5 pt-4 border-t border-white/20 flex flex-wrap items-center gap-x-6 gap-y-2 text-body-sm text-white/90">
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

      {/* Right Authentication Form Panel (centered card on Desktop, Tablet & Mobile) */}
      <div className="bg-[#FBF9F5] flex flex-col items-center p-4 sm:p-6 lg:p-4 xl:p-6 lg:overflow-y-auto">
        <div className="my-auto w-full max-w-[440px] flex flex-col items-center">
        <div className="w-full bg-white border border-[#C1C8C2] rounded-2xl p-5 sm:p-6 flex flex-col gap-3">
          {/* Card Brand Mark */}
          <div className="text-center flex flex-col items-center gap-0.5">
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
                className={`py-1.5 sm:py-2 rounded-full text-center font-label text-label-md transition-colors ${
                  activeTab === 'login'
                    ? 'bg-[#012D1D] text-white'
                    : 'text-[#414844] hover:text-[#012D1D]'
                }`}
              >
                Login
              </Link>
              <Link
                to="/signup"
                className={`py-1.5 sm:py-2 rounded-full text-center font-label text-label-md transition-colors ${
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
            <h1 className="font-headline text-[28px] sm:text-headline-lg text-[#1B1C1A] leading-tight">
              {title}
            </h1>
            <p className="font-body text-body-sm text-[#414844] mt-1 max-w-xs mx-auto">
              {subtitle}
            </p>
          </div>

          {children}

          {footer && (
            <div className="text-center font-body text-body-sm text-[#414844] pt-0.5">
              {footer}
            </div>
          )}
        </div>
        </div>
      </div>
    </div>
  );
}

function OrDivider() {
  return (
    <div className="flex items-center gap-3">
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
    const missing = [];
    if (!email.trim()) missing.push('email address');
    if (!password) missing.push('password');
    if (missing.length === 2) {
      return setError('Please enter your email address and password.');
    }
    if (!email.trim()) return setError('Please enter your email address.');
    if (!password) return setError('Please enter your password.');
    if (!isValidEmail(email)) return setError('Invalid email or password.');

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
      <form onSubmit={handleSubmit} autoComplete="off" noValidate className="flex flex-col gap-3">
        <div>
          <label className="block font-label text-label-sm text-[#1B1C1A] mb-1">Email Address</label>
          <input
            type="email"
            name="customer-login-email"
            autoComplete="off"
            value={email}
            onChange={(e) => { setEmail(e.target.value); setError(''); }}
            placeholder="Enter your email address"
            className="w-full rounded-lg border-[#C1C8C2] bg-white px-3.5 py-2 font-body text-body-md focus:border-[#012D1D] focus:ring-0"
          />
        </div>
        <div>
          <label className="block font-label text-label-sm text-[#1B1C1A] mb-1">Password</label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              name="customer-login-password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => { setPassword(e.target.value); setError(''); }}
              placeholder="Enter your password"
              className="w-full pr-11 rounded-lg border-[#C1C8C2] bg-white px-3.5 py-2 font-body text-body-md focus:border-[#012D1D] focus:ring-0"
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
          <div className="p-2.5 rounded-lg bg-light-error-container text-light-on-error-container font-body text-body-sm flex items-start gap-2">
            <span className="material-symbols-outlined text-title-sm mt-0.5 shrink-0" aria-hidden="true">error</span>
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="btn-press w-full py-2.5 rounded-full bg-[#012D1D] text-white font-label text-label-lg hover:bg-[#1B4332] disabled:opacity-60"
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
    const missing = [];
    if (!form.name.trim()) missing.push('Full Name');
    if (!form.email.trim()) missing.push('Email Address');
    if (!form.password) missing.push('Password');
    if (!form.confirmPassword) missing.push('Confirm Password');
    if (missing.length > 0) {
      return setError(
        missing.length === 1
          ? `Please enter your ${missing[0]}.`
          : `Missing required fields: ${missing.join(', ')}.`
      );
    }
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
      <form onSubmit={handleSubmit} autoComplete="off" noValidate className="flex flex-col gap-2.5">
        <div>
          <label className="block font-label text-label-sm text-[#1B1C1A] mb-1">Full Name</label>
          <input
            type="text"
            name="customer-signup-name"
            autoComplete="off"
            value={form.name}
            onChange={(e) => { setForm({ ...form, name: e.target.value }); setError(''); }}
            placeholder="Enter your full name"
            className="w-full rounded-lg border-[#C1C8C2] bg-white px-3.5 py-2 font-body text-body-md focus:border-[#012D1D] focus:ring-0"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label className="block font-label text-label-sm text-[#1B1C1A] mb-1">Email Address</label>
            <input
              type="email"
              name="customer-signup-email"
              autoComplete="off"
              value={form.email}
              onChange={(e) => { setForm({ ...form, email: e.target.value }); setError(''); }}
              placeholder="you@example.com"
              className="w-full rounded-lg border-[#C1C8C2] bg-white px-3.5 py-2 font-body text-body-md focus:border-[#012D1D] focus:ring-0"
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
              className="w-full rounded-lg border-[#C1C8C2] bg-white px-3.5 py-2 font-body text-body-md focus:border-[#012D1D] focus:ring-0"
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
              className="w-full pr-11 rounded-lg border-[#C1C8C2] bg-white px-3.5 py-2 font-body text-body-md focus:border-[#012D1D] focus:ring-0"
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
              className="w-full pr-11 rounded-lg border-[#C1C8C2] bg-white px-3.5 py-2 font-body text-body-md focus:border-[#012D1D] focus:ring-0"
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
          <div className="p-2.5 rounded-lg bg-light-error-container text-light-on-error-container font-body text-body-sm flex items-start gap-2">
            <span className="material-symbols-outlined text-title-sm mt-0.5 shrink-0" aria-hidden="true">error</span>
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="btn-press w-full py-2.5 rounded-full bg-[#012D1D] text-white font-label text-label-lg hover:bg-[#1B4332] disabled:opacity-60 mt-0.5"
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
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    const cleanedEmail = email.trim().toLowerCase();
    setLoading(true);
    try {
      await apiRequest('/auth/customer/forgot-password', {
        method: 'POST',
        body: { email: cleanedEmail },
      });
      showToast('If an account exists, a 6-digit verification code has been sent.', 'info');
      navigate('/verify-reset-code', { state: { email: cleanedEmail } });
    } catch (err) {
      setError(err.message || 'Unable to process your request right now. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SplitAuthLayout
      icon="lock_reset"
      title="Forgot Your Password?"
      subtitle="Enter your registered email address and we will send you a 6-digit verification code."
      footer={
        <Link to="/login" className="inline-flex items-center gap-1 font-label text-label-sm text-[#012D1D] hover:underline">
          <span className="material-symbols-outlined text-body-md" aria-hidden="true">arrow_back</span>
          Back to Login
        </Link>
      }
    >
      <form onSubmit={handleSubmit} autoComplete="off" noValidate className="flex flex-col gap-3.5">
        <div>
          <label className="block font-label text-label-sm text-[#1B1C1A] mb-1">Email Address</label>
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
          <div className="p-2.5 rounded-lg bg-light-error-container text-light-on-error-container font-body text-body-sm flex items-start gap-2">
            <span className="material-symbols-outlined text-title-sm mt-0.5 shrink-0" aria-hidden="true">error</span>
            <span>{error}</span>
          </div>
        )}
        <button
          type="submit"
          disabled={loading}
          className="btn-press w-full py-2.5 rounded-full bg-[#012D1D] text-white font-label text-label-lg hover:bg-[#1B4332] disabled:opacity-60"
        >
          {loading ? 'Sending Code…' : 'Send Verification Code'}
        </button>
      </form>
    </SplitAuthLayout>
  );
}

export function VerifyResetCodePage() {
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const email = (location.state?.email || '').trim().toLowerCase();

  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(60);
  const inputsRef = useRef([]);

  useEffect(() => {
    if (!email) {
      navigate('/forgot-password', { replace: true });
      return;
    }
    inputsRef.current[0]?.focus();
  }, [email, navigate]);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleDigitChange = (index, rawValue) => {
    const onlyDigit = rawValue.replace(/\D/g, '').slice(-1);
    setError('');
    setDigits((prev) => {
      const next = [...prev];
      next[index] = onlyDigit;
      return next;
    });
    if (onlyDigit && index < 5) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace') {
      if (!digits[index] && index > 0) {
        e.preventDefault();
        inputsRef.current[index - 1]?.focus();
        setDigits((prev) => {
          const next = [...prev];
          next[index - 1] = '';
          return next;
        });
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      inputsRef.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    const pasted = (e.clipboardData?.getData('text') || '').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    e.preventDefault();
    setError('');
    const next = ['', '', '', '', '', ''];
    for (let i = 0; i < pasted.length; i += 1) {
      next[i] = pasted[i];
    }
    setDigits(next);
    const focusIdx = Math.min(5, pasted.length);
    inputsRef.current[focusIdx]?.focus();
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setError('');
    const code = digits.join('');
    if (!/^\d{6}$/.test(code)) {
      setError('Please enter the complete 6-digit verification code.');
      return;
    }

    setLoading(true);
    try {
      const res = await apiRequest('/auth/customer/verify-reset-otp', {
        method: 'POST',
        body: { email, code },
      });
      if (!res?.resetToken) {
        setError('Unable to verify code. Please try again.');
        return;
      }
      navigate('/reset-password', {
        replace: true,
        state: { resetToken: res.resetToken },
      });
    } catch (err) {
      setError(err.message || 'Invalid or expired verification code.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (cooldown > 0 || resending) return;
    setError('');
    setResending(true);
    try {
      await apiRequest('/auth/customer/forgot-password', {
        method: 'POST',
        body: { email },
      });
      setDigits(['', '', '', '', '', '']);
      setCooldown(60);
      showToast('If an account exists, a new verification code has been sent.', 'info');
      inputsRef.current[0]?.focus();
    } catch (err) {
      setError(err.message || 'Could not resend verification code. Please try again.');
    } finally {
      setResending(false);
    }
  };

  return (
    <SplitAuthLayout
      icon="mark_email_read"
      title="Verify Your Email"
      subtitle="Enter the 6-digit verification code sent to your email address."
      footer={
        <Link to="/forgot-password" className="inline-flex items-center gap-1 font-label text-label-sm text-[#012D1D] hover:underline">
          <span className="material-symbols-outlined text-body-md" aria-hidden="true">arrow_back</span>
          Back to Forgot Password
        </Link>
      }
    >
      <form onSubmit={handleVerify} autoComplete="off" noValidate className="flex flex-col gap-3.5">
        <div className="flex items-center justify-center gap-2 sm:gap-2.5" onPaste={handlePaste}>
          {digits.map((d, i) => (
            <input
              key={i}
              ref={(el) => { inputsRef.current[i] = el; }}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={1}
              aria-label={`Verification digit ${i + 1}`}
              value={d}
              onChange={(e) => handleDigitChange(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              className="w-11 h-12 sm:w-12 sm:h-13 text-center font-mono text-title-lg font-bold rounded-lg border border-[#C1C8C2] bg-white text-[#012D1D] focus:border-[#012D1D] focus:ring-0"
            />
          ))}
        </div>

        {error && (
          <div className="p-2.5 rounded-lg bg-light-error-container text-light-on-error-container font-body text-body-sm flex items-start gap-2">
            <span className="material-symbols-outlined text-title-sm mt-0.5 shrink-0" aria-hidden="true">error</span>
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="btn-press w-full py-2.5 rounded-full bg-[#012D1D] text-white font-label text-label-lg hover:bg-[#1B4332] disabled:opacity-60"
        >
          {loading ? 'Verifying…' : 'Verify Code'}
        </button>

        <div className="text-center font-body text-body-sm text-[#414844]">
          {cooldown > 0 ? (
            <span>Resend code in <strong>{cooldown}s</strong></span>
          ) : (
            <button
              type="button"
              onClick={handleResend}
              disabled={resending}
              className="font-label text-label-sm text-[#012D1D] hover:underline disabled:opacity-60"
            >
              {resending ? 'Sending…' : 'Resend Code'}
            </button>
          )}
        </div>
      </form>
    </SplitAuthLayout>
  );
}

export function ResetPasswordPage() {
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const token = String(location.state?.resetToken || '').trim();

  const [checking, setChecking] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);
  const [tokenError, setTokenError] = useState('');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    if (!token) {
      setTokenValid(false);
      setTokenError('Please verify your email with a 6-digit code before resetting your password.');
      setChecking(false);
      return;
    }

    setChecking(true);
    apiRequest('/auth/customer/reset-password/verify', {
      method: 'POST',
      body: { token },
    })
      .then(() => {
        if (!active) return;
        setTokenValid(true);
        setTokenError('');
      })
      .catch((err) => {
        if (!active) return;
        setTokenValid(false);
        setTokenError(err.message || 'Your password reset session is invalid or has expired.');
      })
      .finally(() => {
        if (active) setChecking(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!password) return setError('Please enter a new password.');
    if (password.length < 6) return setError('Password must be at least 6 characters.');
    if (!confirmPassword) return setError('Please confirm your new password.');
    if (password !== confirmPassword) return setError('Passwords do not match.');

    setLoading(true);
    try {
      const res = await apiRequest('/auth/customer/reset-password', {
        method: 'POST',
        body: { token, password },
      });
      showToast(res?.message || 'Your password has been reset successfully.', 'success');
      navigate('/login', { replace: true });
    } catch (err) {
      const msg = err.message || 'Unable to reset password. Please request a new verification code.';
      setError(msg);
      if (msg.toLowerCase().includes('invalid') || msg.toLowerCase().includes('expired')) {
        setTokenValid(false);
        setTokenError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <SplitAuthLayout
      icon="shield"
      title="Reset Your Password"
      subtitle={
        tokenValid
          ? 'Create a new secure password for your ROVAAN account.'
          : 'Verify your email first to securely reset your password.'
      }
      footer={
        <Link to="/login" className="inline-flex items-center gap-1 font-label text-label-sm text-[#012D1D] hover:underline">
          <span className="material-symbols-outlined text-body-md" aria-hidden="true">arrow_back</span>
          Back to Login
        </Link>
      }
    >
      {checking ? (
        <div className="py-6 text-center font-body text-body-sm text-[#414844]">
          Verifying your session…
        </div>
      ) : !tokenValid ? (
        <div className="flex flex-col gap-3">
          <div className="p-3.5 rounded-xl bg-light-error-container text-light-on-error-container font-body text-body-sm text-center leading-relaxed">
            {tokenError || 'Your password reset session is invalid or has expired.'}
          </div>
          <Link
            to="/forgot-password"
            className="btn-press w-full py-2.5 rounded-full bg-[#012D1D] text-white text-center font-label text-label-lg hover:bg-[#1B4332]"
          >
            Request Verification Code
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} autoComplete="off" noValidate className="flex flex-col gap-3">
          <div>
            <label className="block font-label text-label-sm text-[#1B1C1A] mb-1">New Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                name="customer-reset-password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError(''); }}
                placeholder="Minimum 6 characters"
                className="w-full pr-11 rounded-lg border-[#C1C8C2] bg-white px-3.5 py-2 font-body text-body-md focus:border-[#012D1D] focus:ring-0"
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
                name="customer-reset-confirm"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => { setConfirmPassword(e.target.value); setError(''); }}
                placeholder="Re-enter your new password"
                className="w-full pr-11 rounded-lg border-[#C1C8C2] bg-white px-3.5 py-2 font-body text-body-md focus:border-[#012D1D] focus:ring-0"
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
            <div className="p-2.5 rounded-lg bg-light-error-container text-light-on-error-container font-body text-body-sm flex items-start gap-2">
              <span className="material-symbols-outlined text-title-sm mt-0.5 shrink-0" aria-hidden="true">error</span>
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-press w-full py-2.5 rounded-full bg-[#012D1D] text-white font-label text-label-lg hover:bg-[#1B4332] disabled:opacity-60"
          >
            {loading ? 'Resetting Password…' : 'Reset Password'}
          </button>
        </form>
      )}
    </SplitAuthLayout>
  );
}
