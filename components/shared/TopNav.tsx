'use client';

import { useLanguageStore } from '../../store/useLanguageStore';
import { useAuthStore } from '../../store/useAuthStore';
import { useRouter } from 'next/navigation';

export default function TopNav({ title }: { title?: string }) {
  const { language, setLanguage } = useLanguageStore();
  const { user, logout } = useAuthStore();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const roleColor: Record<string, string> = {
    'System Admin': '#a78bfa',
    'Warehouse Manager': '#34d399',
    'Shop Manager': '#60a5fa',
    Accountant: '#fbbf24',
    Viewer: '#94a3b8',
  };

  return (
    <header className="topnav" style={{ justifyContent: 'space-between' }}>
      {/* Left — page context */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        {title && (
          <span style={{ fontSize: '0.9375rem', fontWeight: 600, color: 'var(--clr-text-primary)' }}>
            {title}
          </span>
        )}
      </div>

      {/* Right — controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        {/* Language Toggle */}
        <button
          id="btn-lang-toggle"
          onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
          style={{
            padding: '5px 12px',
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
                background: `linear-gradient(135deg, ${roleColor[user.role] || '#6366f1'}, #6366f1)`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '12px', fontWeight: 700, color: '#fff',
                flexShrink: 0,
              }}
              title={`${user.name} — ${user.role}`}
            >
              {user.name.charAt(0).toUpperCase()}
            </div>

            {/* Name + Role */}
            <div style={{ lineHeight: 1.2 }}>
              <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--clr-text-primary)' }}>
                {user.name}
              </div>
              <div
                style={{
                  fontSize: '0.625rem', fontWeight: 600,
                  textTransform: 'uppercase', letterSpacing: '0.06em',
                  color: roleColor[user.role] || 'var(--clr-accent-hover)',
                }}
              >
                {user.role}
              </div>
            </div>

            {/* Separator */}
            <div style={{ width: '1px', height: '20px', background: 'var(--clr-border)' }} />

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
              onMouseEnter={(e) => { (e.target as HTMLElement).style.color = '#f87171'; }}
              onMouseLeave={(e) => { (e.target as HTMLElement).style.color = 'var(--clr-text-muted)'; }}
            >
              Sign out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
