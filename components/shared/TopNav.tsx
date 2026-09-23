'use client';

import { useLanguageStore } from '../../store/useLanguageStore';
import { useAuthStore } from '../../store/useAuthStore';

export default function TopNav() {
  const { language, setLanguage } = useLanguageStore();
  const { user, logout } = useAuthStore();

  return (
    <header className="h-16 border-b border-slate-800 bg-slate-900/60 px-6 flex items-center justify-between">
      <div className="font-semibold text-white">Warehouse Management System</div>
      <div className="flex items-center gap-4 text-sm">
        <button
          onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
          className="px-3 py-1 rounded-md bg-slate-800 text-slate-200 hover:bg-slate-700 transition"
        >
          {language === 'en' ? 'हिन्दी' : 'EN'}
        </button>
        {user && (
          <div className="flex items-center gap-3 text-slate-300">
            <span>{user.name} ({user.role})</span>
            <button
              onClick={logout}
              className="text-xs text-rose-400 hover:text-rose-300"
            >
              Sign out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
