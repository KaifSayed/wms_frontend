'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useAuthStore } from '../../../store/useAuthStore';
import { usePermissionStore } from '../../../store/usePermissionStore';
import { useTranslation } from '../../../hooks/useTranslation';
import axiosInstance from '../../../lib/axiosInstance';
import { useUIStore } from '../../../store/useUIStore';
import { Moon, Sun, Eye, EyeOff } from 'lucide-react';

const ROLE_DASHBOARD_MAP: Record<string, string> = {
  'System Admin': '/admin/dashboard',
  'Warehouse Manager': '/warehouse/dashboard',
  'Shop Manager': '/shop/dashboard',
  Accountant: '/accounts/dashboard',
  Viewer: '/dashboard',
};

export default function LoginPage() {
  const router = useRouter();
  const { t, language, setLanguage } = useTranslation();
  const { setAuth } = useAuthStore();
  const { setPermissions } = usePermissionStore();
  const { theme, toggleTheme } = useUIStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data } = await axiosInstance.post('/auth/login', { email, password });
      const { token, user } = data.data;
      setAuth(token, user);

      const permRes = await axiosInstance.get('/roles/my-permissions', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const permissions = permRes.data?.data?.permissions || {};
      setPermissions(typeof permissions === 'object' ? Object.fromEntries(Object.entries(permissions)) : {});

      const destination = ROLE_DASHBOARD_MAP[user.role] || '/dashboard';
      router.push(destination);
    } catch (err: any) {
      setError(err.response?.data?.message || t('auth.invalidCredentials'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page-root">
      {/* Top Controls */}
      <div className="login-top-controls">
        <button
          onClick={toggleTheme}
          className="login-icon-btn"
          title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
          aria-label="Toggle theme"
          id="btn-toggle-theme"
        >
          {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
        </button>
        <button
          onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
          className="login-lang-btn"
          title={language === 'en' ? 'Switch to Hindi' : 'Switch to English'}
          aria-label="Toggle language"
          id="btn-toggle-language"
        >
          {language === 'en' ? 'हिन्दी' : 'EN'}
        </button>
      </div>

      {/* Center Card */}
      <main className="login-center">
        <div className="login-card">

          {/* Logo */}
          <div className="login-logo-wrap">
            <div className="login-logo-img-wrap">
              <Image
                src="/khushi-nx-logo.png"
                alt="Khushi NX Logo"
                width={110}
                height={110}
                className="login-logo-img"
                priority
                onError={(e) => {
                  // Fallback: hide img and show monogram
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                  const fallback = target.nextElementSibling as HTMLElement;
                  if (fallback) fallback.style.display = 'flex';
                }}
              />
              {/* Fallback monogram shown if logo fails */}
              <div className="login-logo-fallback" style={{ display: 'none' }}>
                <span>K</span>
              </div>
            </div>
            <div className="login-logo-brand-text">
              <span className="login-brand-name">Khushi NX</span>
              <span className="login-brand-sub">Warehouse Management System</span>
            </div>
          </div>

          {/* Heading */}
          <h1 className="login-heading">{t('auth.welcomeBack')}</h1>
          <p className="login-subheading">{t('auth.loginSubtitle')}</p>

          {/* Error Banner */}
          {error && (
            <div role="alert" className="login-error-banner" id="login-error">
              <span aria-hidden="true">⚠</span>
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleLogin} className="login-form" noValidate>

            {/* Email */}
            <div className="login-field">
              <label htmlFor="email" className="login-label">
                {t('auth.email')}
              </label>
              <input
                id="email"
                type="email"
                className="login-input"
                placeholder="user@wms.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>

            {/* Password */}
            <div className="login-field">
              <label htmlFor="password" className="login-label">
                {t('auth.password')}
              </label>
              <div className="login-input-wrap">
                <input
                  id="password"
                  type={showPass ? 'text' : 'password'}
                  className="login-input login-input-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((p) => !p)}
                  tabIndex={0}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                  className="login-eye-btn"
                  id="btn-toggle-password"
                >
                  {showPass ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            {/* Remember Me / Forgot Password */}
            <div className="login-remember-row">
              <label className="login-remember-label" htmlFor="remember-me">
                <input
                  type="checkbox"
                  id="remember-me"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="login-checkbox"
                />
                <span>{t('auth.rememberMe')}</span>
              </label>
              <button
                type="button"
                className="login-forgot-btn"
                id="btn-forgot-password"
                onClick={() => router.push('/forgot-password')}
              >
                {t('auth.forgotPassword')}
              </button>
            </div>

            {/* Submit */}
            <button
              id="btn-login"
              type="submit"
              className="login-submit-btn"
              disabled={loading}
            >
              {loading ? (
                <span className="login-btn-inner">
                  <span className="login-spinner" />
                  {t('common.loading')}
                </span>
              ) : (
                t('auth.login')
              )}
            </button>
          </form>
        </div>

        {/* Footer */}
        <footer className="login-footer">
          {t('auth.footerText')}
        </footer>
      </main>

      <style jsx>{`
        /* ===========================
           LOGIN PAGE ROOT
        =========================== */
        .login-page-root {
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

        /* ===========================
           TOP CONTROLS
        =========================== */
        .login-top-controls {
          position: fixed;
          top: 1rem;
          right: 1rem;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          z-index: 50;
        }

        .login-icon-btn {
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
        .login-icon-btn:hover {
          color: var(--clr-text-primary);
          border-color: var(--clr-border-hover);
          background: var(--clr-bg-card);
        }
        .login-icon-btn:focus-visible {
          box-shadow: 0 0 0 2px var(--clr-accent);
        }

        .login-lang-btn {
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
        .login-lang-btn:hover {
          color: var(--clr-text-primary);
          border-color: var(--clr-border-hover);
          background: var(--clr-bg-card);
        }
        .login-lang-btn:focus-visible {
          box-shadow: 0 0 0 2px var(--clr-accent);
        }

        /* ===========================
           CENTER CONTENT
        =========================== */
        .login-center {
          width: 100%;
          max-width: 440px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1.25rem;
        }

        /* ===========================
           CARD
        =========================== */
        .login-card {
          width: 100%;
          background: var(--clr-bg-card);
          border: 1px solid var(--clr-border);
          border-radius: 20px;
          padding: 2.25rem 2rem 2rem;
          box-shadow: 0 4px 24px rgba(0,0,0,0.06);
        }

        /* ===========================
           LOGO SECTION
        =========================== */
        .login-logo-wrap {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.625rem;
          margin-bottom: 1.75rem;
        }

        .login-logo-img-wrap {
          position: relative;
          width: 100px;
          height: 100px;
        }

        .login-logo-img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          filter: drop-shadow(0 2px 12px rgba(218,165,32,0.3));
        }

        .login-logo-fallback {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          background: linear-gradient(135deg, #b8860b, #daa520, #ffd700);
          align-items: center;
          justify-content: center;
          font-size: 2.25rem;
          font-weight: 900;
          color: #fff;
          box-shadow: 0 4px 16px rgba(218,165,32,0.4);
        }

        .login-logo-brand-text {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 2px;
          text-align: center;
        }

        .login-brand-name {
          font-size: 1.125rem;
          font-weight: 800;
          color: var(--clr-text-primary);
          letter-spacing: -0.01em;
        }

        .login-brand-sub {
          font-size: 0.6875rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: var(--clr-text-muted);
        }

        /* ===========================
           HEADINGS
        =========================== */
        .login-heading {
          font-size: 1.6rem;
          font-weight: 800;
          color: var(--clr-text-primary);
          letter-spacing: -0.02em;
          margin-bottom: 0.375rem;
          line-height: 1.2;
        }

        .login-subheading {
          font-size: 0.875rem;
          color: var(--clr-text-secondary);
          margin-bottom: 1.5rem;
          line-height: 1.5;
        }

        /* ===========================
           ERROR
        =========================== */
        .login-error-banner {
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

        .dark .login-error-banner {
          background: rgba(239, 68, 68, 0.12);
          border-color: rgba(239, 68, 68, 0.25);
          color: #f87171;
        }

        /* ===========================
           FORM
        =========================== */
        .login-form {
          display: flex;
          flex-direction: column;
          gap: 1.125rem;
        }

        .login-field {
          display: flex;
          flex-direction: column;
          gap: 0.375rem;
        }

        .login-label {
          font-size: 0.6875rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: var(--clr-text-secondary);
        }

        .login-input {
          width: 100%;
          height: 46px;
          padding: 0 0.875rem;
          background: var(--clr-bg-base);
          border: 1.5px solid var(--clr-border);
          border-radius: 10px;
          color: var(--clr-text-primary);
          font-size: 0.9rem;
          font-family: inherit;
          outline: none;
          transition: border-color 150ms ease, box-shadow 150ms ease;
        }
        .login-input::placeholder {
          color: var(--clr-text-muted);
        }
        .login-input:focus {
          border-color: var(--clr-accent);
          box-shadow: 0 0 0 3px var(--clr-accent-glow);
        }

        .login-input-wrap {
          position: relative;
          display: flex;
          align-items: center;
        }

        .login-input-password {
          padding-right: 3rem;
        }

        .login-eye-btn {
          position: absolute;
          right: 0.75rem;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          cursor: pointer;
          color: var(--clr-text-muted);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0.25rem;
          border-radius: 6px;
          transition: color 150ms ease;
          outline: none;
        }
        .login-eye-btn:hover {
          color: var(--clr-text-primary);
        }
        .login-eye-btn:focus-visible {
          box-shadow: 0 0 0 2px var(--clr-accent);
        }

        /* ===========================
           REMEMBER ME ROW
        =========================== */
        .login-remember-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.5rem;
          margin-top: -0.25rem;
        }

        .login-remember-label {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          cursor: pointer;
          font-size: 0.8125rem;
          color: var(--clr-text-secondary);
          user-select: none;
        }

        .login-checkbox {
          width: 15px;
          height: 15px;
          cursor: pointer;
          accent-color: var(--clr-accent);
          flex-shrink: 0;
        }

        .login-forgot-btn {
          background: none;
          border: none;
          cursor: pointer;
          font-size: 0.8125rem;
          font-weight: 600;
          color: var(--clr-accent);
          font-family: inherit;
          padding: 0;
          outline: none;
          transition: opacity 150ms ease;
          white-space: nowrap;
          flex-shrink: 0;
        }
        .login-forgot-btn:hover {
          opacity: 0.8;
          text-decoration: underline;
        }
        .login-forgot-btn:focus-visible {
          outline: 2px solid var(--clr-accent);
          border-radius: 4px;
        }

        /* ===========================
           SUBMIT BUTTON
        =========================== */
        .login-submit-btn {
          width: 100%;
          height: 48px;
          background: var(--clr-accent);
          color: #fff;
          border: none;
          border-radius: 10px;
          font-size: 0.9375rem;
          font-weight: 700;
          letter-spacing: 0.02em;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: inherit;
          transition: background 150ms ease, transform 100ms ease;
          outline: none;
          margin-top: 0.25rem;
        }
        .login-submit-btn:hover:not(:disabled) {
          background: var(--clr-accent-hover);
        }
        .login-submit-btn:active:not(:disabled) {
          transform: scale(0.99);
        }
        .login-submit-btn:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }
        .login-submit-btn:focus-visible {
          box-shadow: 0 0 0 3px var(--clr-accent-glow);
        }

        .login-btn-inner {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .login-spinner {
          width: 18px;
          height: 18px;
          border: 2px solid rgba(255,255,255,0.35);
          border-top-color: #fff;
          border-radius: 50%;
          animation: spin 0.65s linear infinite;
          flex-shrink: 0;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        /* ===========================
           FOOTER
        =========================== */
        .login-footer {
          font-size: 0.75rem;
          color: var(--clr-text-muted);
          text-align: center;
          line-height: 1.5;
        }

        /* ===========================
           RESPONSIVE
        =========================== */
        @media (max-width: 480px) {
          .login-card {
            padding: 1.75rem 1.25rem 1.5rem;
            border-radius: 16px;
          }

          .login-logo-img-wrap {
            width: 80px;
            height: 80px;
          }

          .login-heading {
            font-size: 1.375rem;
          }

          .login-remember-row {
            flex-wrap: wrap;
            gap: 0.625rem;
          }
        }
      `}</style>
    </div>
  );
}
