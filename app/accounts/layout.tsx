import Link from 'next/link';

export default function AccountsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <aside className="w-64 border-r border-slate-800 bg-slate-900/60 p-4 flex flex-col">
        <div className="font-bold text-lg text-white mb-6">Accounts & Finance</div>
        <nav className="space-y-1 text-sm">
          <Link href="/accounts/dashboard" className="block px-3 py-2 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white">Dashboard</Link>
          <Link href="/accounts/credit" className="block px-3 py-2 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white">Credit Records</Link>
          <Link href="/accounts/expenses" className="block px-3 py-2 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white">Expense Approvals</Link>
          <Link href="/accounts/reports" className="block px-3 py-2 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white">Financial Reports</Link>
        </nav>
      </aside>
      <main className="flex-1 p-8">{children}</main>
    </div>
  );
}
