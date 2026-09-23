import Link from 'next/link';

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8 text-center">
      <div className="max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl">
        <h1 className="text-3xl font-bold tracking-tight text-white mb-3">
          Warehouse Management System (WMS)
        </h1>
        <p className="text-slate-400 mb-8">
          Women's Clothing Warehouse & Sales Management Platform — Phase 1
        </p>

        <div className="grid grid-cols-2 gap-4 text-left">
          <Link
            href="/admin/dashboard"
            className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/50 hover:border-indigo-500 hover:bg-slate-800 transition"
          >
            <h3 className="font-semibold text-white">Admin Workspace</h3>
            <p className="text-xs text-slate-400 mt-1">Users, Roles, Settings</p>
          </Link>

          <Link
            href="/warehouse/dashboard"
            className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/50 hover:border-indigo-500 hover:bg-slate-800 transition"
          >
            <h3 className="font-semibold text-white">Warehouse Workspace</h3>
            <p className="text-xs text-slate-400 mt-1">Products, Stock, Dispatches</p>
          </Link>

          <Link
            href="/shop/dashboard"
            className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/50 hover:border-indigo-500 hover:bg-slate-800 transition"
          >
            <h3 className="font-semibold text-white">Shop Workspace</h3>
            <p className="text-xs text-slate-400 mt-1">Dispatches, Payments</p>
          </Link>

          <Link
            href="/accounts/dashboard"
            className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/50 hover:border-indigo-500 hover:bg-slate-800 transition"
          >
            <h3 className="font-semibold text-white">Accounts Workspace</h3>
            <p className="text-xs text-slate-400 mt-1">Credit, Expenses, Reports</p>
          </Link>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-800 flex justify-center gap-4">
          <Link
            href="/login"
            className="px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium transition"
          >
            Sign In
          </Link>
        </div>
      </div>
    </main>
  );
}
