'use client';

import { useTranslation } from '../../hooks/useTranslation';
import { useAuthStore } from '../../store/useAuthStore';
import { useUIStore } from '../../store/useUIStore';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Menu, Sun, Moon } from 'lucide-react';

export default function TopNav({ title }: { title?: string }) {
  const { t, language, setLanguage } = useTranslation();
  const { user, logout } = useAuthStore();
  const { theme, toggleTheme, toggleMobileSidebar } = useUIStore();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <header className="topnav" style={{ justifyContent: 'space-between' }}>
      {/* Left — page context */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {/* Mobile Hamburger Menu */}
        <button
          onClick={toggleMobileSidebar}
          className="md:hidden flex items-center justify-center p-2 rounded-md hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors text-[var(--clr-text-secondary)]"
          style={{ background: 'none', border: 'none', cursor: 'pointer', outline: 'none' }}
        >
          <Menu size={20} />
        </button>
        
        {title && (
          <span className="truncate" style={{ fontSize: '0.9375rem', fontWeight: 600, color: 'var(--clr-text-primary)' }}>
            {title}
          </span>
        )}
      </div>

      {/* Right — controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-full bg-[var(--clr-bg-elevated)] border border-[var(--clr-border)] text-[var(--clr-text-secondary)] hover:text-[var(--clr-text-primary)] transition-all flex items-center justify-center"
          title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
        >
          {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
        </button>

        {/* Language Toggle */}
        <button
          id="btn-lang-toggle"
          onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
          style={{
            padding: '4px 10px',
            borderRadius: '999px',
            background: 'var(--clr-bg-elevated)',
            border: '1px solid var(--clr-border)',
            color: 'var(--clr-text-secondary)',
            fontSize: '0.75rem',
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'all 150ms',
            fontFamily: 'inherit',
          }}
          title={language === 'en' ? 'Switch to Hindi' : 'Switch to English'}
        >
          {language === 'en' ? 'हिन्दी' : 'EN'}
        </button>

        {/* User Info */}
        {user && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {/* Avatar */}
            <div
              style={{
                width: '30px', height: '30px',
                borderRadius: '50%',
                background: 'var(--clr-accent)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '12px', fontWeight: 700, color: '#fff',
                flexShrink: 0,
              }}
              title={`${user.name} — ${user.role}`}
            >
              {user.name.charAt(0).toUpperCase()}
            </div>

            {/* Name + Role */}
            <div className="hidden sm:block" style={{ lineHeight: 1.2 }}>
              <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--clr-text-primary)' }}>
                {user.name}
              </div>
              <div
                style={{
                  fontSize: '0.625rem', fontWeight: 600,
                  textTransform: 'uppercase', letterSpacing: '0.06em',
                  color: 'var(--clr-text-muted)',
                }}
              >
                {user.role}
              </div>
            </div>

            {/* Separator */}
            <div style={{ width: '1px', height: '20px', background: 'var(--clr-border)' }} />

            {/* Profile Link */}
            <Link
              href="/profile"
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                fontSize: '0.75rem', fontWeight: 500,
                color: 'var(--clr-text-muted)',
                padding: '4px 6px',
                borderRadius: 'var(--radius-sm)',
                transition: 'all 150ms',
                textDecoration: 'none'
              }}
              onMouseEnter={(e) => { (e.target as HTMLElement).style.color = 'var(--clr-text-primary)'; }}
              onMouseLeave={(e) => { (e.target as HTMLElement).style.color = 'var(--clr-text-muted)'; }}
            >
              {t('nav.profile') === 'nav.profile' ? 'Profile' : t('nav.profile')}
            </Link>

            {/* Separator */}
            <div style={{ width: '1px', height: '12px', background: 'var(--clr-border)', opacity: 0.5 }} />

            {/* Logout */}
            <button
              id="btn-logout"
              onClick={handleLogout}
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                fontSize: '0.75rem', fontWeight: 500,
                color: 'var(--clr-text-muted)',
                padding: '4px 6px',
                borderRadius: 'var(--radius-sm)',
                transition: 'all 150ms',
                fontFamily: 'inherit',
              }}
              onMouseEnter={(e) => { (e.target as HTMLElement).style.color = 'var(--clr-danger)'; }}
              onMouseLeave={(e) => { (e.target as HTMLElement).style.color = 'var(--clr-text-muted)'; }}
            >
              {t('auth.logout')}
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
