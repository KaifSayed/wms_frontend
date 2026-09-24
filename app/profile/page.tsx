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
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });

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
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      alert("New password and confirm password do not match");
      return;
    }
    changePasswordMutation.mutate({
      currentPassword: passwordForm.currentPassword,
      newPassword: passwordForm.newPassword
    }, {
      onSuccess: () => {
        setIsPasswordModalOpen(false);
        setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      },
    });
  };

  if (isLoading) return <div className="p-8 text-center text-[var(--clr-text-muted)] flex flex-col items-center justify-center min-h-[50vh]"><div className="spinner mb-4"></div>Loading profile...</div>;
  if (isError || !profile) return <div className="p-8 text-center text-red-500">Failed to load profile</div>;

  return (
    <RoleGuard>
      <div className="max-w-5xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6 sm:space-y-8">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[var(--clr-text-primary)] tracking-tight">{t('profile.title')}</h1>
            <p className="text-[var(--clr-text-secondary)] mt-1">{t('profile.subtitle')}</p>
          </div>
        </div>

        {/* Profile Card */}
        <div className="card overflow-hidden">
          {/* Header Section */}
          <div className="p-6 sm:p-8 flex flex-col md:flex-row items-center md:items-start gap-6 relative bg-[var(--clr-bg-card)]">
            {/* Avatar */}
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-[var(--clr-accent)] flex items-center justify-center text-4xl font-bold text-white shadow-md shrink-0 border-4 border-[var(--clr-bg-surface)] z-10">
              {profile.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            
            {/* User Info */}
            <div className="flex-1 text-center md:text-left z-10 w-full">
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--clr-text-primary)] tracking-tight">
                {profile.name}
              </h2>
              <p className="text-[var(--clr-text-secondary)] text-sm sm:text-base mt-1">
                {profile.email}
              </p>
              
              <div className="mt-4 flex flex-wrap items-center justify-center md:justify-start gap-3">
                <span className="badge badge-accent px-3 py-1.5 text-[11px] sm:text-xs">
                  <Shield size={14} /> {profile.role}
                </span>
                {profile.employeeCode && (
                  <span className="badge badge-neutral px-3 py-1.5 text-[11px] sm:text-xs">
                    ID: {profile.employeeCode}
                  </span>
                )}
                <span className={`badge px-3 py-1.5 text-[11px] sm:text-xs ${profile.isActive ? 'badge-success' : 'badge-danger'}`}>
                  <Activity size={14} /> {profile.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-row md:flex-col gap-3 w-full md:w-auto mt-2 md:mt-0 z-10 shrink-0">
              <button 
                onClick={openEditModal} 
                className="btn btn-primary flex-1 md:flex-none flex items-center justify-center gap-2 py-2.5"
              >
                <Edit2 size={16} /> 
                <span className="hidden sm:inline">{t('profile.editProfile')}</span>
                <span className="sm:hidden">Edit</span>
              </button>
              <button 
                onClick={() => setIsPasswordModalOpen(true)} 
                className="btn btn-ghost flex-1 md:flex-none flex items-center justify-center gap-2 py-2.5"
              >
                <Key size={16} /> 
                <span className="hidden sm:inline">{t('profile.changePassword')}</span>
                <span className="sm:hidden">Password</span>
              </button>
            </div>
          </div>
          
          <hr className="border-[var(--clr-border)] m-0" />

          {/* Details Area */}
          <div className="p-6 sm:p-8 bg-[var(--clr-bg-base)]">
            <h3 className="text-lg font-semibold text-[var(--clr-text-primary)] mb-6 flex items-center gap-2">
               <User size={18} className="text-[var(--clr-accent)]" /> {t('profile.personalInfo')}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {/* Full Name */}
              <div className="bg-[var(--clr-bg-card)] p-4 sm:p-5 rounded-xl border border-[var(--clr-border)] flex items-start gap-4 hover:border-[var(--clr-border-hover)] transition-colors">
                <div className="w-10 h-10 rounded-lg bg-[var(--clr-accent-glow)] text-[var(--clr-accent)] flex items-center justify-center shrink-0">
                  <User size={20} />
                </div>
                <div className="overflow-hidden">
                  <div className="text-xs font-semibold uppercase tracking-wider text-[var(--clr-text-muted)] mb-1">{t('profile.fullName')}</div>
                  <div className="font-medium text-[var(--clr-text-primary)] truncate text-sm sm:text-base">{profile.name}</div>
                </div>
              </div>
              
              {/* Email */}
              <div className="bg-[var(--clr-bg-card)] p-4 sm:p-5 rounded-xl border border-[var(--clr-border)] flex items-start gap-4 hover:border-[var(--clr-border-hover)] transition-colors">
                <div className="w-10 h-10 rounded-lg bg-[var(--clr-accent-glow)] text-[var(--clr-accent)] flex items-center justify-center shrink-0">
                  <Mail size={20} />
                </div>
                <div className="overflow-hidden">
                  <div className="text-xs font-semibold uppercase tracking-wider text-[var(--clr-text-muted)] mb-1">{t('auth.email')}</div>
                  <div className="font-medium text-[var(--clr-text-primary)] truncate text-sm sm:text-base">{profile.email}</div>
                </div>
              </div>

              {/* Mobile */}
              <div className="bg-[var(--clr-bg-card)] p-4 sm:p-5 rounded-xl border border-[var(--clr-border)] flex items-start gap-4 hover:border-[var(--clr-border-hover)] transition-colors">
                <div className="w-10 h-10 rounded-lg bg-[var(--clr-accent-glow)] text-[var(--clr-accent)] flex items-center justify-center shrink-0">
                  <Phone size={20} />
                </div>
                <div className="overflow-hidden">
                  <div className="text-xs font-semibold uppercase tracking-wider text-[var(--clr-text-muted)] mb-1">{t('profile.mobile')}</div>
                  <div className="font-medium text-[var(--clr-text-primary)] truncate text-sm sm:text-base">{profile.phone || 'Not provided'}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Profile Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-[var(--clr-bg-card)] border border-[var(--clr-border)] rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-5 sm:p-6 border-b border-[var(--clr-border)] flex items-center justify-between">
              <h3 className="text-lg font-bold text-[var(--clr-text-primary)]">{t('profile.editProfile')}</h3>
              <button onClick={() => setIsEditModalOpen(false)} className="text-[var(--clr-text-muted)] hover:text-[var(--clr-text-primary)] transition-colors p-1" aria-label="Close">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="p-5 sm:p-6 space-y-5">
              <div className="form-group">
                <label className="form-label">{t('profile.fullName')}</label>
                <input type="text" required className="input" value={editForm.name} onChange={e => setEditForm({ ...editForm, name: e.target.value })} placeholder="John Doe" />
              </div>
              <div className="form-group">
                <label className="form-label">{t('profile.mobile')}</label>
                <input type="tel" className="input" value={editForm.phone} onChange={e => setEditForm({ ...editForm, phone: e.target.value })} placeholder="+1 (555) 000-0000" />
              </div>
              <div className="pt-2 flex flex-col-reverse sm:flex-row gap-3 sm:justify-end">
                <button type="button" onClick={() => setIsEditModalOpen(false)} className="btn btn-ghost w-full sm:w-auto">Cancel</button>
                <button type="submit" disabled={updateProfileMutation.isPending} className="btn btn-primary w-full sm:w-auto">
                  {updateProfileMutation.isPending ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Saving...
                    </span>
                  ) : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Change Password Modal */}
      {isPasswordModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-[var(--clr-bg-card)] border border-[var(--clr-border)] rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-5 sm:p-6 border-b border-[var(--clr-border)] flex items-center justify-between">
              <h3 className="text-lg font-bold text-[var(--clr-text-primary)]">{t('profile.changePassword')}</h3>
              <button onClick={() => setIsPasswordModalOpen(false)} className="text-[var(--clr-text-muted)] hover:text-[var(--clr-text-primary)] transition-colors p-1" aria-label="Close">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handlePasswordSubmit} className="p-5 sm:p-6 space-y-5">
              <div className="form-group">
                <label className="form-label">{t('auth.currentPassword')}</label>
                <input type="password" required className="input font-mono tracking-wider" value={passwordForm.currentPassword} onChange={e => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })} placeholder="••••••••" />
              </div>
              <div className="form-group">
                <label className="form-label">{t('auth.newPassword')}</label>
                <input type="password" required className="input font-mono tracking-wider" value={passwordForm.newPassword} onChange={e => setPasswordForm({ ...passwordForm, newPassword: e.target.value })} placeholder="••••••••" />
              </div>
              <div className="form-group">
                <label className="form-label">Confirm New Password</label>
                <input type="password" required className="input font-mono tracking-wider" value={passwordForm.confirmPassword} onChange={e => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })} placeholder="••••••••" />
              </div>
              <div className="pt-2 flex flex-col-reverse sm:flex-row gap-3 sm:justify-end">
                <button type="button" onClick={() => setIsPasswordModalOpen(false)} className="btn btn-ghost w-full sm:w-auto">Cancel</button>
                <button type="submit" disabled={changePasswordMutation.isPending} className="btn btn-primary w-full sm:w-auto">
                  {changePasswordMutation.isPending ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Updating...
                    </span>
                  ) : 'Update Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </RoleGuard>
  );
}
