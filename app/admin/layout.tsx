import Link from 'next/link';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <aside className="w-64 border-r border-slate-800 bg-slate-900/60 p-4 flex flex-col">
        <div className="font-bold text-lg text-white mb-6">WMS Admin</div>
        <nav className="space-y-1 text-sm">
          <Link href="/admin/dashboard" className="block px-3 py-2 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white">Dashboard</Link>
          <Link href="/admin/users" className="block px-3 py-2 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white">Users</Link>
          <Link href="/admin/roles" className="block px-3 py-2 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white">Roles</Link>
          <Link href="/admin/settings" className="block px-3 py-2 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white">Settings</Link>
          <Link href="/admin/audit-log" className="block px-3 py-2 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white">Audit Log</Link>
        </nav>
      </aside>
      <main className="flex-1 p-8">{children}</main>
    </div>
  );
}
