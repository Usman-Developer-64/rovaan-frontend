import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../../context/StoreContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { apiRequest } from '../../utils/api.js';
import { isValidEmail } from '../../utils/format.js';

function AdminAuthShell({ badge = 'Restricted Admin Portal', title, subtitle, children, footer }) {
  return (
    <div className="min-h-screen bg-light-surface-container-low flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 sm:p-8 flex flex-col gap-5 shadow-sm">
        <div className="text-center flex flex-col items-center gap-2">
          <div className="inline-flex items-center gap-2 text-light-primary">
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">spa</span>
            <span className="font-headline text-headline-md tracking-wider uppercase">ROVAAN</span>
          </div>
          <span className="px-3 py-0.5 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm text-light-secondary">
            {badge}
          </span>
          <h1 className="font-headline text-headline-lg text-light-on-surface mt-1">{title}</h1>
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

export function AdminLoginPage() {
  const { loginAdmin, verifyAdminOtp, resendAdminOtp, adminUser } = useStore();
  const { showToast } = useToast();
  const navigate = useNavigate();

  // mode: 'login' | 'verify'
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [maskedEmail, setMaskedEmail] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (adminUser?.role === 'admin') {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [adminUser, navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() && !password) return setError('Please enter your admin email and password.');
    if (!email.trim()) return setError('Please enter your admin email address.');
    if (!password) return setError('Please enter your admin password.');
    if (!isValidEmail(email)) return setError('Invalid email or password.');

    setLoading(true);
    try {
      const res = await loginAdmin(email.trim(), password);
      if (res?.requiresVerification) {
        setMaskedEmail(res.maskedEmail || email.trim());
        setInfoMessage(res.message || 'Verification code generated.');
        setOtpCode('');
        setPassword('');
        setMode('verify');
        showToast('Enter the 6-digit verification code to continue.', 'info');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setError('');
    const cleaned = otpCode.replace(/\D/g, '');
    if (cleaned.length !== 6) return setError('Please enter the full 6-digit verification code.');

    setLoading(true);
    try {
      await verifyAdminOtp(email.trim(), cleaned);
      showToast('Verification successful! Welcome to ROVAAN Admin Console.', 'success');
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError('');
    setResending(true);
    try {
      const res = await resendAdminOtp(email.trim());
      setInfoMessage(res.message || 'A new verification code has been generated.');
      showToast('New verification code generated.', 'success');
    } catch (err) {
      setError(err.message);
    } finally {
      setResending(false);
    }
  };

  if (mode === 'verify') {
    return (
      <AdminAuthShell
        badge="2-Step Verification"
        title="Verify Your Sign In"
        subtitle={`Enter the 6-digit verification code for ${maskedEmail}.`}
        footer={
          <button
            type="button"
            onClick={() => { setMode('login'); setError(''); setOtpCode(''); }}
            className="text-light-primary font-label hover:underline"
          >
            Back to Admin Sign In
          </button>
        }
      >
        <form onSubmit={handleVerify} autoComplete="off" noValidate className="flex flex-col gap-4">
          {infoMessage && (
            <div className="p-3 rounded-lg bg-info-container text-on-info-container font-body text-body-sm flex items-start gap-2">
              <span className="material-symbols-outlined text-title-sm mt-0.5 shrink-0" aria-hidden="true">mark_email_read</span>
              <span>{infoMessage}</span>
            </div>
          )}
          <div>
            <label className="block font-label text-label-sm mb-1 text-center">6-Digit Verification Code</label>
            <input
              type="text"
              name="admin-otp"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              autoFocus
              value={otpCode}
              onChange={(e) => { setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6)); setError(''); }}
              placeholder="000000"
              className="w-full text-center tracking-[0.5em] font-mono text-headline-sm rounded-lg border-light-outline-variant bg-light-surface py-3 focus:border-light-primary focus:ring-0"
            />
          </div>
          {error && (
            <div className="p-3 rounded-lg bg-light-error-container text-light-on-error-container font-body text-body-sm flex items-start gap-2">
              <span className="material-symbols-outlined text-title-sm mt-0.5 shrink-0" aria-hidden="true">lock</span>
              <span>{error}</span>
            </div>
          )}
          <button
            type="submit"
            disabled={loading || otpCode.length !== 6}
            className="btn-press w-full py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container disabled:opacity-60"
          >
            {loading ? 'Verifying Code…' : 'Verify & Open Console'}
          </button>
          <button
            type="button"
            onClick={handleResend}
            disabled={resending}
            className="btn-press w-full py-2.5 rounded-full border border-light-outline-variant font-label text-label-sm text-light-on-surface hover:bg-light-surface-container-low disabled:opacity-60"
          >
            {resending ? 'Sending New Code…' : 'Resend Verification Code'}
          </button>
        </form>
      </AdminAuthShell>
    );
  }

  return (
    <AdminAuthShell
      title="Admin Sign In"
      subtitle="Step 1 of 2: Enter your admin credentials. Verification code is required next."
      footer={
        <Link to="/admin/forgot-password" className="font-label text-label-sm text-light-primary hover:underline">
          Forgot Password?
        </Link>
      }
    >
      <form onSubmit={handleLogin} autoComplete="off" noValidate className="flex flex-col gap-4">
        <div>
          <label className="block font-label text-label-sm mb-1">Admin Email</label>
          <input
            type="email"
            name="admin-login-email"
            autoComplete="off"
            value={email}
            onChange={(e) => { setEmail(e.target.value); setError(''); }}
            placeholder="Enter admin email"
            className="w-full rounded-lg border-light-outline-variant bg-light-surface focus:border-light-primary focus:ring-0"
          />
        </div>
        <div>
          <label className="block font-label text-label-sm mb-1">Admin Password</label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              name="admin-login-password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => { setPassword(e.target.value); setError(''); }}
              placeholder="Enter admin password"
              className="w-full pr-11 rounded-lg border-light-outline-variant bg-light-surface focus:border-light-primary focus:ring-0"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant hover:text-light-primary"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {showPassword ? 'visibility_off' : 'visibility'}
              </span>
            </button>
          </div>
        </div>
        {error && (
          <div className="p-3 rounded-lg bg-light-error-container text-light-on-error-container font-body text-body-sm flex items-start gap-2">
            <span className="material-symbols-outlined text-title-sm mt-0.5 shrink-0" aria-hidden="true">lock</span>
            <span>{error}</span>
          </div>
        )}
        <button
          type="submit"
          disabled={loading}
          className="btn-press w-full py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container disabled:opacity-60"
        >
          {loading ? 'Checking Credentials…' : 'Sign In'}
        </button>
      </form>
    </AdminAuthShell>
  );
}

export function AdminSignupPage() {
  return (
    <AdminAuthShell
      title="Admin Access Restricted"
      subtitle="Public registration for admin accounts is disabled for security."
    >
      <p className="font-body text-body-sm text-light-on-surface-variant text-center">
        Only the authorized store administrator can access the console.
      </p>
    </AdminAuthShell>
  );
}

export function AdminForgotPasswordPage() {
  const { showToast } = useToast();
  const navigate = useNavigate();

  // step: 'email' | 'otp' | 'reset'
  const [step, setStep] = useState('email');
  const [email, setEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setError('');
    if (!isValidEmail(email)) return setError('Please enter a valid admin email address.');

    setLoading(true);
    try {
      const res = await apiRequest('/auth/admin/forgot-password', {
        method: 'POST',
        body: { email: email.trim().toLowerCase() },
      });
      setInfoMessage(
        res?.message ||
          'If an account exists with this email address, a 6-digit verification code has been sent.'
      );
      setOtpCode('');
      setStep('otp');
      showToast('Verification code requested.', 'info');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    const cleaned = otpCode.replace(/\D/g, '');
    if (cleaned.length !== 6) return setError('Please enter the 6-digit verification code.');

    setLoading(true);
    try {
      const res = await apiRequest('/auth/admin/verify-reset-otp', {
        method: 'POST',
        body: { email: email.trim().toLowerCase(), code: cleaned },
      });
      if (!res?.resetToken) {
        setError('Unable to verify code. Please try again.');
        return;
      }
      setResetToken(res.resetToken);
      setStep('reset');
      showToast('Code verified. Enter your new admin password.', 'success');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    if (password.length < 6) return setError('Password must be at least 6 characters.');
    if (password !== confirmPassword) return setError('Passwords do not match.');

    setLoading(true);
    try {
      const res = await apiRequest('/auth/admin/reset-password', {
        method: 'POST',
        body: { token: resetToken, password },
      });
      showToast(res?.message || 'Admin password has been reset successfully.', 'success');
      navigate('/admin/login', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminAuthShell
      badge="Admin Password Reset"
      title={
        step === 'email'
          ? 'Forgot Admin Password'
          : step === 'otp'
          ? 'Verify Your Email'
          : 'Set New Password'
      }
      subtitle={
        step === 'email'
          ? 'Enter your admin email address to receive a 6-digit password reset code.'
          : step === 'otp'
          ? 'Enter the 6-digit password reset code sent to your email.'
          : 'Create a new secure password for your Admin Console.'
      }
      footer={
        <Link to="/admin/login" className="font-label text-label-sm text-light-primary hover:underline">
          Back to Admin Sign In
        </Link>
      }
    >
      {step === 'email' && (
        <form onSubmit={handleRequestOtp} autoComplete="off" noValidate className="flex flex-col gap-4">
          <div>
            <label className="block font-label text-label-sm mb-1">Admin Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setError(''); }}
              placeholder="Enter admin email"
              className="w-full rounded-lg border-light-outline-variant bg-light-surface focus:border-light-primary focus:ring-0"
            />
          </div>
          {error && (
            <div className="p-3 rounded-lg bg-light-error-container text-light-on-error-container font-body text-body-sm">
              {error}
            </div>
          )}
          <button
            type="submit"
            disabled={loading}
            className="btn-press w-full py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container disabled:opacity-60"
          >
            {loading ? 'Sending Code…' : 'Send Verification Code'}
          </button>
        </form>
      )}

      {step === 'otp' && (
        <form onSubmit={handleVerifyOtp} autoComplete="off" noValidate className="flex flex-col gap-4">
          {infoMessage && (
            <div className="p-3 rounded-lg bg-info-container text-on-info-container font-body text-body-sm">
              {infoMessage}
            </div>
          )}
          <div>
            <label className="block font-label text-label-sm mb-1 text-center">6-Digit Reset Code</label>
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              autoFocus
              value={otpCode}
              onChange={(e) => { setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6)); setError(''); }}
              placeholder="000000"
              className="w-full text-center tracking-[0.5em] font-mono text-headline-sm rounded-lg border-light-outline-variant bg-light-surface py-3 focus:border-light-primary focus:ring-0"
            />
          </div>
          {error && (
            <div className="p-3 rounded-lg bg-light-error-container text-light-on-error-container font-body text-body-sm">
              {error}
            </div>
          )}
          <button
            type="submit"
            disabled={loading || otpCode.length !== 6}
            className="btn-press w-full py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container disabled:opacity-60"
          >
            {loading ? 'Verifying…' : 'Verify Code'}
          </button>
          <button
            type="button"
            onClick={handleRequestOtp}
            disabled={loading}
            className="btn-press w-full py-2.5 rounded-full border border-light-outline-variant font-label text-label-sm text-light-on-surface hover:bg-light-surface-container-low disabled:opacity-60"
          >
            Resend Code
          </button>
        </form>
      )}

      {step === 'reset' && (
        <form onSubmit={handleResetPassword} autoComplete="off" noValidate className="flex flex-col gap-4">
          <div>
            <label className="block font-label text-label-sm mb-1">New Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError(''); }}
                placeholder="Minimum 6 characters"
                className="w-full pr-11 rounded-lg border-light-outline-variant bg-light-surface focus:border-light-primary focus:ring-0"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  {showPassword ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
          </div>
          <div>
            <label className="block font-label text-label-sm mb-1">Confirm Password</label>
            <input
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => { setConfirmPassword(e.target.value); setError(''); }}
              placeholder="Re-enter new password"
              className="w-full rounded-lg border-light-outline-variant bg-light-surface focus:border-light-primary focus:ring-0"
            />
          </div>
          {error && (
            <div className="p-3 rounded-lg bg-light-error-container text-light-on-error-container font-body text-body-sm">
              {error}
            </div>
          )}
          <button
            type="submit"
            disabled={loading}
            className="btn-press w-full py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container disabled:opacity-60"
          >
            {loading ? 'Updating Password…' : 'Reset Admin Password'}
          </button>
        </form>
      )}
    </AdminAuthShell>
  );
}

export function AdminResetPasswordPage() {
  return <AdminForgotPasswordPage />;
}
