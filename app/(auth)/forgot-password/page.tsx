'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useAuthStore } from '../../../store/useAuthStore';
import { usePermissionStore } from '../../../store/usePermissionStore';
import { useTranslation } from '../../../hooks/useTranslation';
import axiosInstance from '../../../lib/axiosInstance';
import { useUIStore } from '../../../store/useUIStore';
import { Moon, Sun, Eye, EyeOff, ArrowLeft, Mail, KeyRound, CheckCircle2, RefreshCw } from 'lucide-react';

const ROLE_DASHBOARD_MAP: Record<string, string> = {
  'System Admin': '/admin/dashboard',
  'Warehouse Manager': '/admin/dashboard',
  'Shop Manager': '/admin/dashboard',
  Accountant: '/admin/dashboard',
  Viewer: '/admin/dashboard',
};

export default function ForgotPasswordPage() {
  const router = useRouter();
  const { t, language, setLanguage } = useTranslation();
  const { setAuth } = useAuthStore();
  const { setPermissions } = usePermissionStore();
  const { theme, toggleTheme } = useUIStore();

  // Multi-step flow: 'email' | 'otp' | 'password' | 'success'
  const [step, setStep] = useState<'email' | 'otp' | 'password' | 'success'>('email');

  // Form states
  const [email, setEmail] = useState('');
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // UI state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(60);
  const [isTimerActive, setIsTimerActive] = useState(false);
  const [resetResultData, setResetResultData] = useState<{ token: string; user: any } | null>(null);

  // OTP input refs
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // 1-minute countdown timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isTimerActive && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev - 1);
      }, 1000);
    } else if (timerSeconds === 0) {
      setIsTimerActive(false);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTimerActive, timerSeconds]);

  // Handle Step 1: Send OTP to Email
  const handleRequestOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError('');
    setInfoMessage('');

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail) {
      setError(t('auth.email') + ' is required');
      return;
    }

    setLoading(true);
    try {
      const res = await axiosInstance.post('/auth/forgot-password', { email: trimmedEmail });
      const data = res.data;
      setInfoMessage(data.message || t('auth.otpSentMessage'));
      setStep('otp');
      setTimerSeconds(60);
      setIsTimerActive(true);
      // Auto focus first OTP input box on step change
      setTimeout(() => {
        inputRefs.current[0]?.focus();
      }, 150);
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to send OTP code');
    } finally {
      setLoading(false);
    }
  };

  // Handle Step 2: Verify OTP
  const handleVerifyOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError('');
    setInfoMessage('');

    const otpCode = otpDigits.join('');
    if (otpCode.length < 6) {
      setError(t('auth.otpRequired'));
      return;
    }

    setLoading(true);
    try {
      const res = await axiosInstance.post('/auth/verify-otp', {
        email: email.trim().toLowerCase(),
        otp: otpCode,
      });
      const data = res.data;
      setResetToken(data.data?.resetToken || data.resetToken);
      setStep('password');
      setInfoMessage('');
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Invalid or expired OTP code');
    } finally {
      setLoading(false);
    }
  };

  // Handle Step 3: Reset Password
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');

    if (newPassword.length < 6) {
      setError(t('auth.passwordLengthError'));
      return;
    }

    if (newPassword !== confirmPassword) {
      setError(t('auth.passwordMismatch'));
      return;
    }

    setLoading(true);
    try {
      const res = await axiosInstance.post('/auth/reset-password-otp', {
        email: email.trim().toLowerCase(),
        resetToken,
        newPassword,
        confirmPassword,
      });

      const data = res.data;
      if (data.data?.token && data.data?.user) {
        setResetResultData(data.data);
      }
      setStep('success');
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to update password');
    } finally {
      setLoading(false);
    }
  };

  // Handle OTP digit box input
  const handleDigitChange = (index: number, value: string) => {
    const digit = value.replace(/[^0-9]/g, '');
    const newDigits = [...otpDigits];

    if (digit.length > 1) {
      // Handle paste of whole OTP
      const pasted = digit.slice(0, 6).split('');
      for (let i = 0; i < 6; i++) {
        newDigits[i] = pasted[i] || '';
      }
      setOtpDigits(newDigits);
      const nextIndex = Math.min(pasted.length, 5);
      inputRefs.current[nextIndex]?.focus();
      return;
    }

    newDigits[index] = digit;
    setOtpDigits(newDigits);

    // Auto focus next input
    if (digit && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  // Handle OTP backspace navigation
  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  // Handle Direct Login after successful reset
  const handleProceedToDashboard = async () => {
    if (resetResultData?.token && resetResultData?.user) {
      setAuth(resetResultData.token, resetResultData.user);
      try {
        const permRes = await axiosInstance.get('/roles/my-permissions', {
          headers: { Authorization: `Bearer ${resetResultData.token}` },
        });
        const permissions = permRes.data?.data?.permissions || {};
        setPermissions(typeof permissions === 'object' ? Object.fromEntries(Object.entries(permissions)) : {});
      } catch (err) {
        // Continue even if permissions fetch fails
      }
      const dest = ROLE_DASHBOARD_MAP[resetResultData.user.role] || '/admin/dashboard';
      router.push(dest);
    } else {
      router.push('/login');
    }
  };

  return (
    <div className="forgot-page-root">
      {/* Top Controls */}
      <div className="forgot-top-controls">
        <button
          onClick={toggleTheme}
          className="forgot-icon-btn"
          title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
          aria-label="Toggle theme"
          id="btn-toggle-theme"
        >
          {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
        </button>
        <button
          onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
          className="forgot-lang-btn"
          title={language === 'en' ? 'Switch to Hindi' : 'Switch to English'}
          aria-label="Toggle language"
          id="btn-toggle-language"
        >
          {language === 'en' ? 'हिन्दी' : 'EN'}
        </button>
      </div>

      {/* Center Card */}
      <main className="forgot-center">
        <div className="forgot-card">
          {/* Logo & Branding */}
          <div className="forgot-logo-wrap">
            <div className="forgot-logo-img-wrap">
              <Image
                src="/khushi-nx-logo.png"
                alt="Khushi NX Logo"
                width={90}
                height={90}
                className="forgot-logo-img"
                priority
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                  const fallback = target.nextElementSibling as HTMLElement;
                  if (fallback) fallback.style.display = 'flex';
                }}
              />
              <div className="forgot-logo-fallback" style={{ display: 'none' }}>
                <span>K</span>
              </div>
            </div>
            <div className="forgot-logo-brand-text">
              <span className="forgot-brand-name">Khushi NX</span>
              <span className="forgot-brand-sub">Warehouse Management System</span>
            </div>
          </div>

          {/* Step Progress Tracker */}
          {step !== 'success' && (
            <div className="step-tracker">
              <div className={`step-item ${step === 'email' ? 'active' : 'completed'}`}>
                <div className="step-circle">1</div>
                <span className="step-label">{t('auth.email')}</span>
              </div>
              <div className="step-line" />
              <div className={`step-item ${step === 'otp' ? 'active' : step === 'password' ? 'completed' : ''}`}>
                <div className="step-circle">2</div>
                <span className="step-label">OTP</span>
              </div>
              <div className="step-line" />
              <div className={`step-item ${step === 'password' ? 'active' : ''}`}>
                <div className="step-circle">3</div>
                <span className="step-label">{t('auth.password')}</span>
              </div>
            </div>
          )}

          {/* Error Banner */}
          {error && (
            <div role="alert" className="forgot-error-banner" id="forgot-error">
              <span aria-hidden="true">⚠</span>
              <span>{error}</span>
            </div>
          )}

          {/* Info Banner */}
          {infoMessage && (
            <div role="status" className="forgot-info-banner" id="forgot-info">
              <span aria-hidden="true">ℹ</span>
              <span>{infoMessage}</span>
            </div>
          )}

          {/* STEP 1: Enter Email */}
          {step === 'email' && (
            <div>
              <h1 className="forgot-heading">{t('auth.forgotPasswordTitle')}</h1>
              <p className="forgot-subheading">{t('auth.forgotPasswordSubtitle')}</p>

              <form onSubmit={handleRequestOtp} className="forgot-form" noValidate>
                <div className="forgot-field">
                  <label htmlFor="forgot-email" className="forgot-label">
                    {t('auth.email')}
                  </label>
                  <div className="input-with-icon">
                    <Mail size={16} className="input-icon" />
                    <input
                      id="forgot-email"
                      type="email"
                      className="forgot-input with-icon"
                      placeholder="sayedkaif76@gmail.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      autoComplete="email"
                      autoFocus
                    />
                  </div>
                </div>

                <button
                  id="btn-send-otp"
                  type="submit"
                  className="forgot-submit-btn"
                  disabled={loading}
                >
                  {loading ? (
                    <span className="forgot-btn-inner">
                      <span className="forgot-spinner" />
                      {t('common.loading')}
                    </span>
                  ) : (
                    t('auth.sendOtp')
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => router.push('/login')}
                  className="back-to-login-btn"
                  id="btn-back-login"
                >
                  <ArrowLeft size={15} />
                  <span>{t('auth.backToLogin')}</span>
                </button>
              </form>
            </div>
          )}

          {/* STEP 2: Enter OTP & 1-Minute Timer */}
          {step === 'otp' && (
            <div>
              <h1 className="forgot-heading">{t('auth.enterOtpTitle')}</h1>
              <p className="forgot-subheading">
                {t('auth.enterOtpSubtitle')}{' '}
                <strong className="email-highlight">{email}</strong>
              </p>

              <div className="email-chip">
                <span>{email}</span>
                <button
                  type="button"
                  onClick={() => {
                    setStep('email');
                    setError('');
                    setInfoMessage('');
                  }}
                  className="edit-email-btn"
                >
                  {t('auth.editEmail')}
                </button>
              </div>

              <form onSubmit={handleVerifyOtp} className="forgot-form" noValidate>
                {/* 6 Digit Inputs */}
                <div className="otp-inputs-grid">
                  {otpDigits.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={(el) => {
                        inputRefs.current[idx] = el;
                      }}
                      id={`otp-digit-${idx}`}
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={6}
                      className="otp-digit-input"
                      value={digit}
                      onChange={(e) => handleDigitChange(idx, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(idx, e)}
                      autoComplete="off"
                    />
                  ))}
                </div>

                {/* 1-Minute Resend Timer */}
                <div className="resend-row">
                  {isTimerActive ? (
                    <div className="timer-badge">
                      <RefreshCw size={13} className="spin-slow" />
                      <span>
                        {t('auth.resendCodeIn')}{' '}
                        <strong>
                          00:{timerSeconds < 10 ? `0${timerSeconds}` : timerSeconds}
                        </strong>
                      </span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleRequestOtp()}
                      className="resend-active-btn"
                      id="btn-resend-otp"
                      disabled={loading}
                    >
                      <RefreshCw size={14} />
                      <span>{t('auth.resendOtp')}</span>
                    </button>
                  )}
                </div>

                <button
                  id="btn-verify-otp"
                  type="submit"
                  className="forgot-submit-btn"
                  disabled={loading || otpDigits.join('').length < 6}
                >
                  {loading ? (
                    <span className="forgot-btn-inner">
                      <span className="forgot-spinner" />
                      {t('common.loading')}
                    </span>
                  ) : (
                    t('auth.verifyOtp')
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setStep('email');
                    setError('');
                  }}
                  className="back-to-login-btn"
                >
                  <ArrowLeft size={15} />
                  <span>{t('auth.backToLogin')}</span>
                </button>
              </form>
            </div>
          )}

          {/* STEP 3: Change Password (2 Inputs to be sure) */}
          {step === 'password' && (
            <div>
              <h1 className="forgot-heading">{t('auth.setNewPasswordTitle')}</h1>
              <p className="forgot-subheading">{t('auth.setNewPasswordSubtitle')}</p>

              <form onSubmit={handleResetPassword} className="forgot-form" noValidate>
                {/* New Password */}
                <div className="forgot-field">
                  <label htmlFor="new-password" className="forgot-label">
                    {t('auth.newPassword')}
                  </label>
                  <div className="login-input-wrap">
                    <input
                      id="new-password"
                      type={showNewPass ? 'text' : 'password'}
                      className="forgot-input forgot-input-password"
                      placeholder="••••••••"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPass((p) => !p)}
                      aria-label="Toggle password visibility"
                      className="login-eye-btn"
                    >
                      {showNewPass ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                {/* Confirm New Password */}
                <div className="forgot-field">
                  <label htmlFor="confirm-password" className="forgot-label">
                    {t('auth.confirmNewPassword')}
                  </label>
                  <div className="login-input-wrap">
                    <input
                      id="confirm-password"
                      type={showConfirmPass ? 'text' : 'password'}
                      className="forgot-input forgot-input-password"
                      placeholder="••••••••"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPass((p) => !p)}
                      aria-label="Toggle confirm password visibility"
                      className="login-eye-btn"
                    >
                      {showConfirmPass ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                {/* Password Match Indicator */}
                {confirmPassword && (
                  <div
                    className={`pass-match-indicator ${
                      newPassword === confirmPassword ? 'match' : 'mismatch'
                    }`}
                  >
                    {newPassword === confirmPassword
                      ? '✓ Passwords match'
                      : '✗ Passwords do not match'}
                  </div>
                )}

                <button
                  id="btn-update-password"
                  type="submit"
                  className="forgot-submit-btn"
                  disabled={loading || !newPassword || !confirmPassword}
                >
                  {loading ? (
                    <span className="forgot-btn-inner">
                      <span className="forgot-spinner" />
                      {t('common.loading')}
                    </span>
                  ) : (
                    t('auth.updatePassword')
                  )}
                </button>
              </form>
            </div>
          )}

          {/* STEP 4: Success Screen */}
          {step === 'success' && (
            <div className="success-view">
              <div className="success-icon-wrap">
                <CheckCircle2 size={54} className="success-icon" />
              </div>

              <h1 className="forgot-heading">{t('auth.passwordResetSuccess')}</h1>
              <p className="forgot-subheading">{t('auth.passwordResetSuccessMsg')}</p>

              {resetResultData?.user && (
                <div className="user-success-chip">
                  <span className="user-email">{resetResultData.user.email}</span>
                  <span className="user-role-badge">{resetResultData.user.role}</span>
                </div>
              )}

              <div className="success-action-btns">
                <button
                  onClick={handleProceedToDashboard}
                  className="forgot-submit-btn"
                  id="btn-go-dashboard"
                >
                  {resetResultData?.token
                    ? t('auth.proceedToDashboard')
                    : t('auth.proceedToLogin')}
                </button>
                <button
                  onClick={() => router.push('/login')}
                  className="back-to-login-btn"
                  id="btn-login-again"
                >
                  <ArrowLeft size={15} />
                  <span>{t('auth.backToLogin')}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <footer className="forgot-footer">{t('auth.footerText')}</footer>
      </main>

      <style jsx>{`
        .forgot-page-root {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 1.5rem 1rem 2rem;
          background: var(--clr-bg-base);
          position: relative;
          overflow-x: hidden;
        }

        .forgot-top-controls {
          position: fixed;
          top: 1rem;
          right: 1rem;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          z-index: 50;
        }

        .forgot-icon-btn {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: var(--clr-bg-elevated);
          border: 1px solid var(--clr-border);
          color: var(--clr-text-secondary);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 150ms ease;
          outline: none;
        }
        .forgot-icon-btn:hover {
          color: var(--clr-text-primary);
          border-color: var(--clr-border-hover);
          background: var(--clr-bg-card);
        }

        .forgot-lang-btn {
          height: 36px;
          padding: 0 0.875rem;
          border-radius: 99px;
          background: var(--clr-bg-elevated);
          border: 1px solid var(--clr-border);
          color: var(--clr-text-secondary);
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.04em;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 150ms ease;
          outline: none;
          font-family: inherit;
        }
        .forgot-lang-btn:hover {
          color: var(--clr-text-primary);
          border-color: var(--clr-border-hover);
          background: var(--clr-bg-card);
        }

        .forgot-center {
          width: 100%;
          max-width: 440px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1.25rem;
        }

        .forgot-card {
          width: 100%;
          background: var(--clr-bg-card);
          border: 1px solid var(--clr-border);
          border-radius: 20px;
          padding: 2.25rem 2rem 2rem;
          box-shadow: 0 4px 24px rgba(0, 0, 0, 0.06);
        }

        .forgot-logo-wrap {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 1.5rem;
        }

        .forgot-logo-img-wrap {
          position: relative;
          width: 80px;
          height: 80px;
        }

        .forgot-logo-img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          filter: drop-shadow(0 2px 10px rgba(218, 165, 32, 0.3));
        }

        .forgot-logo-fallback {
          width: 70px;
          height: 70px;
          border-radius: 50%;
          background: linear-gradient(135deg, #b8860b, #daa520, #ffd700);
          align-items: center;
          justify-content: center;
          font-size: 2rem;
          font-weight: 900;
          color: #fff;
        }

        .forgot-logo-brand-text {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 2px;
          text-align: center;
        }

        .forgot-brand-name {
          font-size: 1.1rem;
          font-weight: 800;
          color: var(--clr-text-primary);
        }

        .forgot-brand-sub {
          font-size: 0.6875rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: var(--clr-text-muted);
        }

        /* Step Progress Tracker */
        .step-tracker {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          margin-bottom: 1.5rem;
          padding: 0.625rem 1rem;
          background: var(--clr-bg-elevated);
          border-radius: 12px;
          border: 1px solid var(--clr-border);
        }

        .step-item {
          display: flex;
          align-items: center;
          gap: 0.375rem;
          opacity: 0.5;
          transition: all 150ms ease;
        }

        .step-item.active {
          opacity: 1;
        }

        .step-item.completed {
          opacity: 0.85;
        }

        .step-circle {
          width: 22px;
          height: 22px;
          border-radius: 50%;
          background: var(--clr-border);
          color: var(--clr-text-muted);
          font-size: 11px;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .step-item.active .step-circle {
          background: var(--clr-accent);
          color: #fff;
          box-shadow: 0 0 10px rgba(184, 134, 11, 0.4);
        }

        .step-item.completed .step-circle {
          background: #16a34a;
          color: #fff;
        }

        .step-label {
          font-size: 11px;
          font-weight: 600;
          color: var(--clr-text-secondary);
        }

        .step-line {
          width: 16px;
          height: 1px;
          background: var(--clr-border);
        }

        .forgot-heading {
          font-size: 1.45rem;
          font-weight: 800;
          color: var(--clr-text-primary);
          margin-bottom: 0.375rem;
          line-height: 1.25;
        }

        .forgot-subheading {
          font-size: 0.85rem;
          color: var(--clr-text-secondary);
          margin-bottom: 1.25rem;
          line-height: 1.45;
        }

        .email-highlight {
          color: var(--clr-text-primary);
          word-break: break-all;
        }

        .email-chip {
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: var(--clr-bg-elevated);
          border: 1px solid var(--clr-border);
          padding: 0.5rem 0.875rem;
          border-radius: 8px;
          font-size: 12px;
          font-weight: 600;
          color: var(--clr-text-secondary);
          margin-bottom: 1.25rem;
        }

        .edit-email-btn {
          background: none;
          border: none;
          color: var(--clr-accent);
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
          padding: 0;
          text-decoration: underline;
        }

        .forgot-error-banner {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1rem;
          background: rgba(220, 38, 38, 0.08);
          border: 1px solid rgba(220, 38, 38, 0.2);
          border-radius: 10px;
          color: #dc2626;
          font-size: 0.8125rem;
          font-weight: 500;
          margin-bottom: 1.25rem;
        }

        .forgot-info-banner {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1rem;
          background: rgba(184, 134, 11, 0.08);
          border: 1px solid rgba(184, 134, 11, 0.25);
          border-radius: 10px;
          color: #b8860b;
          font-size: 0.8125rem;
          font-weight: 500;
          margin-bottom: 1.25rem;
        }

        .forgot-form {
          display: flex;
          flex-direction: column;
          gap: 1.125rem;
        }

        .forgot-field {
          display: flex;
          flex-direction: column;
          gap: 0.375rem;
        }

        .forgot-label {
          font-size: 0.6875rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: var(--clr-text-secondary);
        }

        .input-with-icon {
          position: relative;
          display: flex;
          align-items: center;
        }

        .input-icon {
          position: absolute;
          left: 0.875rem;
          color: var(--clr-text-muted);
          pointer-events: none;
        }

        .forgot-input {
          width: 100%;
          height: 44px;
          padding: 0 0.875rem;
          background: var(--clr-bg-elevated);
          border: 1px solid var(--clr-border);
          border-radius: 10px;
          font-size: 0.9rem;
          color: var(--clr-text-primary);
          outline: none;
          transition: all 150ms ease;
          font-family: inherit;
        }

        .forgot-input.with-icon {
          padding-left: 2.5rem;
        }

        .forgot-input:focus {
          border-color: var(--clr-accent);
          box-shadow: 0 0 0 3px rgba(184, 134, 11, 0.15);
        }

        .login-input-wrap {
          position: relative;
          display: flex;
          align-items: center;
        }

        .forgot-input-password {
          padding-right: 2.75rem;
        }

        .login-eye-btn {
          position: absolute;
          right: 0.75rem;
          background: none;
          border: none;
          color: var(--clr-text-muted);
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 4px;
        }
        .login-eye-btn:hover {
          color: var(--clr-text-primary);
        }

        /* 6-Digit OTP Inputs */
        .otp-inputs-grid {
          display: grid;
          grid-template-columns: repeat(6, 1fr);
          gap: 0.5rem;
          margin-bottom: 0.5rem;
        }

        .otp-digit-input {
          width: 100%;
          height: 52px;
          text-align: center;
          font-size: 1.35rem;
          font-weight: 800;
          font-family: monospace;
          background: var(--clr-bg-elevated);
          border: 1.5px solid var(--clr-border);
          border-radius: 10px;
          color: var(--clr-text-primary);
          outline: none;
          transition: all 150ms ease;
        }

        .otp-digit-input:focus {
          border-color: var(--clr-accent);
          box-shadow: 0 0 0 3px rgba(184, 134, 11, 0.2);
          background: var(--clr-bg-card);
        }

        /* 1-Minute Resend Row */
        .resend-row {
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 0.25rem 0;
        }

        .timer-badge {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          font-size: 12px;
          color: var(--clr-text-muted);
          background: var(--clr-bg-elevated);
          padding: 0.35rem 0.75rem;
          border-radius: 99px;
          border: 1px solid var(--clr-border);
        }

        .spin-slow {
          animation: spin 3s linear infinite;
        }
        @keyframes spin {
          100% {
            transform: rotate(360deg);
          }
        }

        .resend-active-btn {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          background: none;
          border: none;
          color: var(--clr-accent);
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          padding: 0.35rem 0.75rem;
          border-radius: 8px;
          transition: all 150ms ease;
        }
        .resend-active-btn:hover {
          background: rgba(184, 134, 11, 0.08);
          text-decoration: underline;
        }

        .pass-match-indicator {
          font-size: 12px;
          font-weight: 600;
          padding: 0.25rem 0;
        }
        .pass-match-indicator.match {
          color: #16a34a;
        }
        .pass-match-indicator.mismatch {
          color: #dc2626;
        }

        .forgot-submit-btn {
          width: 100%;
          height: 44px;
          background: linear-gradient(135deg, #b8860b, #daa520);
          color: #ffffff;
          border: none;
          border-radius: 10px;
          font-size: 0.9375rem;
          font-weight: 700;
          cursor: pointer;
          transition: all 150ms ease;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 14px rgba(184, 134, 11, 0.3);
          font-family: inherit;
        }

        .forgot-submit-btn:hover:not(:disabled) {
          background: linear-gradient(135deg, #996515, #b8860b);
          box-shadow: 0 6px 18px rgba(184, 134, 11, 0.4);
          transform: translateY(-1px);
        }

        .forgot-submit-btn:disabled {
          opacity: 0.55;
          cursor: not-allowed;
          box-shadow: none;
          transform: none;
        }

        .forgot-btn-inner {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .forgot-spinner {
          width: 16px;
          height: 16px;
          border: 2px solid rgba(255, 255, 255, 0.4);
          border-top-color: #fff;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
        }

        .back-to-login-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.4rem;
          background: none;
          border: none;
          color: var(--clr-text-secondary);
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          padding: 0.5rem;
          border-radius: 8px;
          transition: all 150ms ease;
        }
        .back-to-login-btn:hover {
          color: var(--clr-text-primary);
          background: var(--clr-bg-elevated);
        }

        /* Success View */
        .success-view {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          padding: 1rem 0;
        }

        .success-icon-wrap {
          margin-bottom: 1.25rem;
          color: #16a34a;
          filter: drop-shadow(0 4px 12px rgba(22, 163, 74, 0.3));
        }

        .user-success-chip {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background: var(--clr-bg-elevated);
          border: 1px solid var(--clr-border);
          padding: 0.5rem 0.875rem;
          border-radius: 99px;
          font-size: 12px;
          margin-bottom: 1.75rem;
        }

        .user-email {
          color: var(--clr-text-secondary);
          font-weight: 600;
        }

        .user-role-badge {
          background: rgba(184, 134, 11, 0.15);
          color: #b8860b;
          font-weight: 700;
          font-size: 11px;
          padding: 2px 8px;
          border-radius: 99px;
        }

        .success-action-btns {
          width: 100%;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .forgot-footer {
          font-size: 0.75rem;
          color: var(--clr-text-muted);
          text-align: center;
        }
      `}</style>
    </div>
  );
}
