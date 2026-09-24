'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '../../../store/useAuthStore';
import { usePermissionStore } from '../../../store/usePermissionStore';
import { useTranslation } from '../../../hooks/useTranslation';
import axiosInstance from '../../../lib/axiosInstance';
import { useUIStore } from '../../../store/useUIStore';
import { Moon, Sun } from 'lucide-react';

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
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // 1. Login — get token + user
      const { data } = await axiosInstance.post('/auth/login', { email, password });
      const { token, user } = data.data;
      setAuth(token, user);

      // 2. Fetch permissions
      const permRes = await axiosInstance.get('/roles/my-permissions', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const permissions = permRes.data?.data?.permissions || {};
      setPermissions(typeof permissions === 'object' ? Object.fromEntries(Object.entries(permissions)) : {});

      // 3. Redirect to role workspace
      const destination = ROLE_DASHBOARD_MAP[user.role] || '/dashboard';
      router.push(destination);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-8 bg-[var(--clr-bg-base)] relative">
      {/* Top Right Controls (Theme & Language) */}
      <div className="absolute top-4 right-4 sm:top-6 sm:right-6 flex items-center gap-3 z-20">
        <button
          onClick={toggleTheme}
          className="h-9 w-9 rounded-full bg-[var(--clr-bg-elevated)] border border-[var(--clr-border)] text-[var(--clr-text-secondary)] hover:text-[var(--clr-text-primary)] transition-all flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--clr-accent)]"
          title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
          aria-label="Toggle theme"
        >
          {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
        </button>

        <button
          onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
          className="h-9 px-3 rounded-full bg-[var(--clr-bg-elevated)] border border-[var(--clr-border)] text-[13px] font-semibold text-[var(--clr-text-secondary)] hover:text-[var(--clr-text-primary)] transition-all flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--clr-accent)]"
          title={language === 'en' ? 'Switch to Hindi' : 'Switch to English'}
          aria-label="Toggle language"
        >
          {language === 'en' ? 'हिन्दी' : 'EN'}
        </button>
      </div>

      <div className="w-full max-w-[460px] bg-[var(--clr-bg-card)] border border-[var(--clr-border)] rounded-2xl p-7 sm:p-8 shadow-sm relative z-10">
        {/* Logo Mark */}
        <div className="flex items-center gap-4 mb-10">
          <div className="w-14 h-14 shrink-0 bg-[var(--clr-accent)] rounded-xl flex items-center justify-center text-2xl font-black text-white shadow-md">
            W
          </div>
          <div>
            <div className="text-lg font-bold text-[var(--clr-text-primary)]">
              Warehouse Management
            </div>
            <div className="text-xs font-semibold text-[var(--clr-text-muted)] uppercase tracking-widest mt-0.5">
              Phase 1 · Nexcore Alliance
            </div>
          </div>
        </div>

        <h1 className="text-3xl font-bold text-[var(--clr-text-primary)] mb-2 tracking-tight">
          {t('auth.welcomeBack')}
        </h1>
        <p className="text-[15px] text-[var(--clr-text-secondary)] mb-10">
          {t('auth.loginSubtitle')}
        </p>

        {error && (
          <div
            role="alert"
            className="bg-rose-500/10 border border-rose-500/20 rounded-lg p-3 text-sm text-rose-600 mb-6 flex items-center gap-2 font-medium"
          >
            <span>⚠</span> {t('auth.invalidCredentials')}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-6">
          {/* Email */}
          <div className="form-group">
            <label htmlFor="email" className="form-label">{t('auth.email')}</label>
            <input
              id="email"
              type="email"
              className="input py-3 bg-[var(--clr-bg-surface)]"
              placeholder="user@wms.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>

          {/* Password */}
          <div className="form-group">
            <label htmlFor="password" className="form-label">{t('auth.password')}</label>
            <div className="relative">
              <input
                id="password"
                type={showPass ? 'text' : 'password'}
                className="input py-3 pr-14 font-mono tracking-wider bg-[var(--clr-bg-surface)]"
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
                aria-label={showPass ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-[var(--clr-text-muted)] hover:text-[var(--clr-text-primary)] transition-colors bg-transparent border-none p-1 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--clr-accent)] rounded"
              >
                {showPass ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          {/* Submit */}
          <button
            id="btn-login"
            type="submit"
            className="btn btn-primary w-full mt-2 py-3 text-[17px] font-bold tracking-wide"
            disabled={loading}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                {t('common.loading')}
              </span>
            ) : (
              t('auth.login')
            )}
          </button>
        </form>

      </div>
    </div>
  );
}
