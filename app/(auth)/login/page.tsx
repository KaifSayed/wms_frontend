'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '../../../store/useAuthStore';
import { usePermissionStore } from '../../../store/usePermissionStore';
import axiosInstance from '../../../lib/axiosInstance';

const ROLE_DASHBOARD_MAP: Record<string, string> = {
  'System Admin': '/admin/dashboard',
  'Warehouse Manager': '/warehouse/dashboard',
  'Shop Manager': '/shop/dashboard',
  Accountant: '/accounts/dashboard',
  Viewer: '/dashboard',
};

export default function LoginPage() {
  const router = useRouter();
  const { setAuth } = useAuthStore();
  const { setPermissions } = usePermissionStore();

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
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
        background: 'radial-gradient(ellipse at 60% 30%, rgba(99,102,241,0.12) 0%, transparent 60%), var(--clr-bg-base)',
      }}
    >
      {/* Decorative blobs */}
      <div
        aria-hidden
        style={{
          position: 'fixed', top: '15%', left: '10%', width: '380px', height: '380px',
          background: 'rgba(99,102,241,0.06)', borderRadius: '50%', filter: 'blur(80px)',
          pointerEvents: 'none',
        }}
      />
      <div
        aria-hidden
        style={{
          position: 'fixed', bottom: '15%', right: '10%', width: '300px', height: '300px',
          background: 'rgba(139,92,246,0.06)', borderRadius: '50%', filter: 'blur(60px)',
          pointerEvents: 'none',
        }}
      />

      <div
        style={{
          width: '100%', maxWidth: '420px',
          background: 'var(--clr-bg-card)',
          border: '1px solid var(--clr-border)',
          borderRadius: 'var(--radius-xl)',
          padding: '2.25rem',
          boxShadow: '0 24px 64px rgba(0,0,0,0.5), 0 0 0 1px rgba(99,102,241,0.08)',
          position: 'relative', zIndex: 1,
        }}
      >
        {/* Logo Mark */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '1.75rem' }}>
          <div
            style={{
              width: '44px', height: '44px', flexShrink: 0,
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              borderRadius: '12px',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '18px', fontWeight: 800, color: '#fff',
              boxShadow: '0 4px 16px rgba(99,102,241,0.35)',
            }}
          >
            W
          </div>
          <div>
            <div style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--clr-text-primary)' }}>
              Warehouse Management
            </div>
            <div style={{ fontSize: '0.6875rem', color: 'var(--clr-text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Phase 1 · Nexcore Alliance
            </div>
          </div>
        </div>

        <h1 style={{ fontSize: '1.625rem', fontWeight: 800, color: 'var(--clr-text-primary)', marginBottom: '4px', letterSpacing: '-0.02em' }}>
          Welcome back
        </h1>
        <p style={{ fontSize: '0.875rem', color: 'var(--clr-text-secondary)', marginBottom: '1.75rem' }}>
          Sign in to your WMS account to continue
        </p>

        {error && (
          <div
            role="alert"
            style={{
              background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)',
              borderRadius: 'var(--radius-md)', padding: '0.625rem 0.875rem',
              fontSize: '0.8125rem', color: '#f87171', marginBottom: '1.25rem',
              display: 'flex', alignItems: 'center', gap: '6px',
            }}
          >
            <span>⚠</span> {error}
          </div>
        )}

        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {/* Email */}
          <div className="form-group">
            <label htmlFor="email" className="form-label">Email Address</label>
            <input
              id="email"
              type="email"
              className="input"
              placeholder="user@wms.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>

          {/* Password */}
          <div className="form-group">
            <label htmlFor="password" className="form-label">Password</label>
            <div style={{ position: 'relative' }}>
              <input
                id="password"
                type={showPass ? 'text' : 'password'}
                className="input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                style={{ paddingRight: '2.75rem' }}
              />
              <button
                type="button"
                onClick={() => setShowPass((p) => !p)}
                tabIndex={-1}
                style={{
                  position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: 'var(--clr-text-muted)', fontSize: '0.75rem', fontWeight: 500,
                  padding: '2px 4px',
                }}
              >
                {showPass ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          {/* Submit */}
          <button
            id="btn-login"
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{ marginTop: '0.5rem', padding: '0.6875rem 1rem', fontSize: '0.9375rem', position: 'relative' }}
          >
            {loading ? (
              <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px' }} />
                Signing in…
              </span>
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        {/* Divider */}
        <div style={{ margin: '1.5rem 0 1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div className="divider" style={{ flex: 1, margin: 0 }} />
          <span style={{ fontSize: '0.75rem', color: 'var(--clr-text-muted)', whiteSpace: 'nowrap' }}>Quick Access</span>
          <div className="divider" style={{ flex: 1, margin: 0 }} />
        </div>

        {/* Demo credential hint */}
        <div
          style={{
            background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)',
            borderRadius: 'var(--radius-md)', padding: '0.75rem',
            fontSize: '0.75rem', color: 'var(--clr-text-secondary)',
            lineHeight: 1.7,
          }}
        >
          <div style={{ fontWeight: 600, color: 'var(--clr-accent-hover)', marginBottom: '4px' }}>Default Admin Credentials</div>
          <div><span style={{ color: 'var(--clr-text-muted)' }}>Email:</span> admin@wms.com</div>
          <div><span style={{ color: 'var(--clr-text-muted)' }}>Password:</span> Admin@12345</div>
          <div style={{ marginTop: '4px', color: 'var(--clr-text-muted)', fontSize: '0.6875rem' }}>
            Run <code style={{ background: 'rgba(0,0,0,0.3)', padding: '1px 5px', borderRadius: '4px' }}>npm run seed</code> in wms_backend/ first.
          </div>
        </div>
      </div>
    </div>
  );
}
