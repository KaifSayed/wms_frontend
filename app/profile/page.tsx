'use client';

import { useState } from 'react';
import RoleGuard from '../../components/guards/RoleGuard';
import { useGetProfile, useUpdateProfile, useChangePassword } from '../../hooks/useProfile';
import { useAuthStore } from '../../store/useAuthStore';
import { useTranslation } from '../../hooks/useTranslation';
import { User, Mail, Phone, Shield, Activity, Edit2, Key, X } from 'lucide-react';

export default function ProfilePage() {
  const { t } = useTranslation();
  const { data: profile, isLoading, isError } = useGetProfile();
  const { user } = useAuthStore();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);

  const updateProfileMutation = useUpdateProfile();
  const changePasswordMutation = useChangePassword();

  const [editForm, setEditForm] = useState({ name: '', phone: '' });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordError, setPasswordError] = useState('');

  const openEditModal = () => {
    if (profile) {
      setEditForm({ name: profile.name || '', phone: profile.phone || '' });
    }
    setIsEditModalOpen(true);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfileMutation.mutate(editForm, {
      onSuccess: () => setIsEditModalOpen(false),
    });
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError(t('auth.passwordMismatch'));
      return;
    }
    changePasswordMutation.mutate(
      {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      },
      {
        onSuccess: () => {
          setIsPasswordModalOpen(false);
          setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
        },
      }
    );
  };

  const avatarLetter = profile?.name?.charAt(0).toUpperCase() || 'U';

  if (isLoading)
    return (
      <RoleGuard>
        <div className="profile-loading">
          <div className="spinner" />
          <span>{t('profile.loadingProfile')}</span>
        </div>
      </RoleGuard>
    );

  if (isError || !profile)
    return (
      <RoleGuard>
        <div className="profile-error">{t('profile.failedToLoad')}</div>
      </RoleGuard>
    );

  return (
    <RoleGuard>
      <div className="profile-page">

        {/* Page Header */}
        <div className="profile-page-header">
          <div>
            <h1 className="profile-page-title">{t('profile.title')}</h1>
            <p className="profile-page-sub">{t('profile.subtitle')}</p>
          </div>
        </div>

        {/* Profile Card */}
        <div className="profile-card">

          {/* Hero Section */}
          <div className="profile-hero">
            {/* Avatar */}
            <div className="profile-avatar-wrap">
              <div className="profile-avatar">{avatarLetter}</div>
            </div>

            {/* User Info */}
            <div className="profile-hero-info">
              <h2 className="profile-name">{profile.name}</h2>
              <p className="profile-email">{profile.email}</p>

              <div className="profile-badges">
                <span className="badge badge-accent profile-badge">
                  <Shield size={12} />
                  {profile.role}
                </span>
                {profile.employeeCode && (
                  <span className="badge badge-neutral profile-badge">
                    ID: {profile.employeeCode}
                  </span>
                )}
                <span
                  className={`badge profile-badge ${
                    profile.isActive ? 'badge-success' : 'badge-danger'
                  }`}
                >
                  <Activity size={12} />
                  {profile.isActive ? t('profile.active') : t('profile.inactive')}
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="profile-hero-actions">
              <button
                onClick={openEditModal}
                className="btn btn-primary profile-action-btn"
                id="btn-edit-profile"
              >
                <Edit2 size={15} />
                <span>{t('profile.editProfile')}</span>
              </button>
              <button
                onClick={() => setIsPasswordModalOpen(true)}
                className="btn btn-ghost profile-action-btn"
                id="btn-change-password"
              >
                <Key size={15} />
                <span>{t('profile.changePassword')}</span>
              </button>
            </div>
          </div>

          <div className="profile-divider" />

          {/* Personal Info Grid */}
          <div className="profile-info-section">
            <h3 className="profile-section-title">
              <User size={16} className="profile-section-icon" />
              {t('profile.personalInfo')}
            </h3>

            <div className="profile-info-grid">
              {/* Full Name */}
              <div className="profile-info-card">
                <div className="profile-info-icon">
                  <User size={18} />
                </div>
                <div className="profile-info-content">
                  <span className="profile-info-label">{t('profile.fullName')}</span>
                  <span className="profile-info-value">{profile.name}</span>
                </div>
              </div>

              {/* Email */}
              <div className="profile-info-card">
                <div className="profile-info-icon">
                  <Mail size={18} />
                </div>
                <div className="profile-info-content">
                  <span className="profile-info-label">{t('auth.email')}</span>
                  <span className="profile-info-value profile-info-value--truncate">
                    {profile.email}
                  </span>
                </div>
              </div>

              {/* Mobile */}
              <div className="profile-info-card">
                <div className="profile-info-icon">
                  <Phone size={18} />
                </div>
                <div className="profile-info-content">
                  <span className="profile-info-label">{t('profile.mobile')}</span>
                  <span className="profile-info-value">
                    {profile.phone || t('profile.notProvided')}
                  </span>
                </div>
              </div>

              {/* Role */}
              <div className="profile-info-card">
                <div className="profile-info-icon">
                  <Shield size={18} />
                </div>
                <div className="profile-info-content">
                  <span className="profile-info-label">{t('profile.role')}</span>
                  <span className="profile-info-value">{profile.role}</span>
                </div>
              </div>

              {/* Status */}
              <div className="profile-info-card">
                <div className="profile-info-icon">
                  <Activity size={18} />
                </div>
                <div className="profile-info-content">
                  <span className="profile-info-label">{t('profile.status')}</span>
                  <span
                    className={`profile-info-value profile-status ${
                      profile.isActive ? 'profile-status--active' : 'profile-status--inactive'
                    }`}
                  >
                    {profile.isActive ? t('profile.active') : t('profile.inactive')}
                  </span>
                </div>
              </div>

              {/* Employee ID */}
              {profile.employeeCode && (
                <div className="profile-info-card">
                  <div className="profile-info-icon">
                    <User size={18} />
                  </div>
                  <div className="profile-info-content">
                    <span className="profile-info-label">{t('profile.employeeId')}</span>
                    <span className="profile-info-value">{profile.employeeCode}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ===========================
          EDIT PROFILE MODAL
      =========================== */}
      {isEditModalOpen && (
        <div
          className="profile-modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsEditModalOpen(false);
          }}
        >
          <div className="profile-modal">
            <div className="profile-modal-header">
              <h3 className="profile-modal-title">{t('profile.editProfile')}</h3>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="profile-modal-close"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="profile-modal-body">
              <div className="form-group">
                <label className="form-label">{t('profile.fullName')}</label>
                <input
                  type="text"
                  required
                  className="input"
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  placeholder="John Doe"
                />
              </div>
              <div className="form-group">
                <label className="form-label">{t('profile.mobile')}</label>
                <input
                  type="tel"
                  className="input"
                  value={editForm.phone}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  placeholder="+91 98765 43210"
                />
              </div>
              <div className="profile-modal-actions">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="btn btn-ghost"
                >
                  {t('profile.cancel')}
                </button>
                <button
                  type="submit"
                  disabled={updateProfileMutation.isPending}
                  className="btn btn-primary"
                >
                  {updateProfileMutation.isPending ? (
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <span className="modal-spinner" />
                      {t('profile.saving')}
                    </span>
                  ) : (
                    t('profile.saveChanges')
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===========================
          CHANGE PASSWORD MODAL
      =========================== */}
      {isPasswordModalOpen && (
        <div
          className="profile-modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsPasswordModalOpen(false);
          }}
        >
          <div className="profile-modal">
            <div className="profile-modal-header">
              <h3 className="profile-modal-title">{t('profile.changePassword')}</h3>
              <button
                onClick={() => setIsPasswordModalOpen(false)}
                className="profile-modal-close"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handlePasswordSubmit} className="profile-modal-body">
              {passwordError && (
                <div className="profile-modal-error">
                  <span>⚠</span> {passwordError}
                </div>
              )}
              <div className="form-group">
                <label className="form-label">{t('auth.currentPassword')}</label>
                <input
                  type="password"
                  required
                  className="input"
                  style={{ fontFamily: 'monospace', letterSpacing: '0.12em' }}
                  value={passwordForm.currentPassword}
                  onChange={(e) =>
                    setPasswordForm({ ...passwordForm, currentPassword: e.target.value })
                  }
                  placeholder="••••••••"
                />
              </div>
              <div className="form-group">
                <label className="form-label">{t('auth.newPassword')}</label>
                <input
                  type="password"
                  required
                  className="input"
                  style={{ fontFamily: 'monospace', letterSpacing: '0.12em' }}
                  value={passwordForm.newPassword}
                  onChange={(e) =>
                    setPasswordForm({ ...passwordForm, newPassword: e.target.value })
                  }
                  placeholder="••••••••"
                />
              </div>
              <div className="form-group">
                <label className="form-label">{t('auth.confirmNewPassword')}</label>
                <input
                  type="password"
                  required
                  className="input"
                  style={{ fontFamily: 'monospace', letterSpacing: '0.12em' }}
                  value={passwordForm.confirmPassword}
                  onChange={(e) =>
                    setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })
                  }
                  placeholder="••••••••"
                />
              </div>
              <div className="profile-modal-actions">
                <button
                  type="button"
                  onClick={() => {
                    setIsPasswordModalOpen(false);
                    setPasswordError('');
                  }}
                  className="btn btn-ghost"
                >
                  {t('profile.cancel')}
                </button>
                <button
                  type="submit"
                  disabled={changePasswordMutation.isPending}
                  className="btn btn-primary"
                >
                  {changePasswordMutation.isPending ? (
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <span className="modal-spinner" />
                      {t('profile.updating')}
                    </span>
                  ) : (
                    t('profile.updatePassword')
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style jsx>{`
        /* ===========================
           PAGE LAYOUT
        =========================== */
        .profile-page {
          max-width: 860px;
          margin: 0 auto;
          padding: 1.5rem 1rem 3rem;
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .profile-loading,
        .profile-error {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 1rem;
          min-height: 50vh;
          color: var(--clr-text-muted);
          font-size: 0.9rem;
        }

        .profile-error {
          color: var(--clr-danger);
        }

        /* ===========================
           PAGE HEADER
        =========================== */
        .profile-page-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
        }

        .profile-page-title {
          font-size: 1.375rem;
          font-weight: 800;
          color: var(--clr-text-primary);
          letter-spacing: -0.015em;
        }

        .profile-page-sub {
          font-size: 0.8125rem;
          color: var(--clr-text-secondary);
          margin-top: 0.25rem;
        }

        /* ===========================
           PROFILE CARD
        =========================== */
        .profile-card {
          background: var(--clr-bg-card);
          border: 1px solid var(--clr-border);
          border-radius: 18px;
          box-shadow: var(--shadow-card);
          overflow: hidden;
        }

        /* ===========================
           HERO
        =========================== */
        .profile-hero {
          display: flex;
          flex-direction: row;
          align-items: center;
          gap: 1.5rem;
          padding: 2rem;
          flex-wrap: wrap;
        }

        .profile-avatar-wrap {
          flex-shrink: 0;
        }

        .profile-avatar {
          width: 88px;
          height: 88px;
          border-radius: 50%;
          background: var(--clr-accent);
          color: #fff;
          font-size: 2rem;
          font-weight: 800;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 3px solid var(--clr-bg-surface);
          box-shadow: 0 0 0 1px var(--clr-border);
          flex-shrink: 0;
        }

        .profile-hero-info {
          flex: 1;
          min-width: 0;
        }

        .profile-name {
          font-size: 1.5rem;
          font-weight: 800;
          color: var(--clr-text-primary);
          letter-spacing: -0.015em;
          line-height: 1.2;
          word-break: break-word;
        }

        .profile-email {
          font-size: 0.875rem;
          color: var(--clr-text-secondary);
          margin-top: 0.25rem;
          word-break: break-word;
        }

        .profile-badges {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
          margin-top: 0.875rem;
        }

        .profile-badge {
          padding: 0.3rem 0.75rem;
          font-size: 0.6875rem;
        }

        .profile-hero-actions {
          display: flex;
          flex-direction: column;
          gap: 0.625rem;
          flex-shrink: 0;
        }

        .profile-action-btn {
          width: 100%;
          justify-content: center;
          gap: 0.5rem;
          padding: 0.625rem 1.25rem;
          min-width: 160px;
        }

        .profile-divider {
          border: none;
          border-top: 1px solid var(--clr-border);
        }

        /* ===========================
           INFO SECTION
        =========================== */
        .profile-info-section {
          padding: 1.75rem 2rem;
          background: var(--clr-bg-base);
        }

        .profile-section-title {
          font-size: 0.9375rem;
          font-weight: 700;
          color: var(--clr-text-primary);
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 1.25rem;
        }

        .profile-section-icon {
          color: var(--clr-accent);
        }

        .profile-info-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
          gap: 1rem;
        }

        .profile-info-card {
          background: var(--clr-bg-card);
          border: 1px solid var(--clr-border);
          border-radius: 12px;
          padding: 1rem;
          display: flex;
          align-items: flex-start;
          gap: 0.875rem;
          transition: border-color 150ms ease;
        }
        .profile-info-card:hover {
          border-color: var(--clr-border-hover);
        }

        .profile-info-icon {
          width: 36px;
          height: 36px;
          border-radius: 9px;
          background: var(--clr-accent-glow);
          color: var(--clr-accent);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .profile-info-content {
          display: flex;
          flex-direction: column;
          gap: 2px;
          min-width: 0;
          flex: 1;
        }

        .profile-info-label {
          font-size: 0.625rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: var(--clr-text-muted);
        }

        .profile-info-value {
          font-size: 0.875rem;
          font-weight: 600;
          color: var(--clr-text-primary);
          word-break: break-word;
        }

        .profile-info-value--truncate {
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .profile-status {
          display: inline-flex;
          align-items: center;
          gap: 0.375rem;
        }

        .profile-status--active {
          color: var(--clr-success);
        }

        .profile-status--inactive {
          color: var(--clr-danger);
        }

        /* ===========================
           MODALS
        =========================== */
        .profile-modal-backdrop {
          position: fixed;
          inset: 0;
          z-index: 50;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(0, 0, 0, 0.55);
          backdrop-filter: blur(4px);
          padding: 1rem;
          animation: fadeIn 200ms ease;
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to   { opacity: 1; }
        }

        .profile-modal {
          background: var(--clr-bg-card);
          border: 1px solid var(--clr-border);
          border-radius: 18px;
          width: 100%;
          max-width: 430px;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.25);
          overflow: hidden;
          animation: slideUp 220ms ease;
        }

        @keyframes slideUp {
          from { transform: translateY(16px); opacity: 0; }
          to   { transform: translateY(0); opacity: 1; }
        }

        .profile-modal-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 1.25rem 1.5rem;
          border-bottom: 1px solid var(--clr-border);
        }

        .profile-modal-title {
          font-size: 1rem;
          font-weight: 700;
          color: var(--clr-text-primary);
        }

        .profile-modal-close {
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
        .profile-modal-close:hover {
          color: var(--clr-text-primary);
        }
        .profile-modal-close:focus-visible {
          box-shadow: 0 0 0 2px var(--clr-accent);
        }

        .profile-modal-body {
          padding: 1.5rem;
          display: flex;
          flex-direction: column;
          gap: 1.125rem;
        }

        .profile-modal-error {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1rem;
          background: rgba(220, 38, 38, 0.08);
          border: 1px solid rgba(220, 38, 38, 0.2);
          border-radius: 8px;
          color: var(--clr-danger);
          font-size: 0.8125rem;
          font-weight: 500;
        }

        .profile-modal-actions {
          display: flex;
          gap: 0.75rem;
          justify-content: flex-end;
          padding-top: 0.25rem;
          flex-wrap: wrap;
        }

        .profile-modal-actions .btn {
          flex: 1;
          min-width: 100px;
          justify-content: center;
        }

        .modal-spinner {
          width: 14px;
          height: 14px;
          border: 2px solid rgba(255,255,255,0.35);
          border-top-color: #fff;
          border-radius: 50%;
          animation: spin 0.65s linear infinite;
          display: inline-block;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        /* ===========================
           RESPONSIVE
        =========================== */
        @media (max-width: 640px) {
          .profile-page {
            padding: 1rem 0.75rem 2.5rem;
          }

          .profile-hero {
            padding: 1.5rem 1.25rem;
            flex-direction: column;
            align-items: flex-start;
          }

          .profile-avatar {
            width: 72px;
            height: 72px;
            font-size: 1.75rem;
          }

          .profile-name {
            font-size: 1.25rem;
          }

          .profile-hero-actions {
            flex-direction: row;
            width: 100%;
          }

          .profile-action-btn {
            flex: 1;
            min-width: 0;
          }

          .profile-info-section {
            padding: 1.25rem 1.25rem;
          }

          .profile-info-grid {
            grid-template-columns: 1fr;
          }

          .profile-modal-actions {
            flex-direction: column-reverse;
          }

          .profile-modal-actions .btn {
            width: 100%;
          }
        }

        @media (max-width: 400px) {
          .profile-hero {
            padding: 1.25rem 1rem;
          }

          .profile-info-section {
            padding: 1.125rem 1rem;
          }
        }
      `}</style>
    </RoleGuard>
  );
}
