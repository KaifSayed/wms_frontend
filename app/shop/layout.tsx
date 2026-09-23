import Link from 'next/link';

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <aside className="w-64 border-r border-slate-800 bg-slate-900/60 p-4 flex flex-col">
        <div className="font-bold text-lg text-white mb-6">Shop Portal</div>
        <nav className="space-y-1 text-sm">
          <Link href="/shop/dashboard" className="block px-3 py-2 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white">Dashboard</Link>
          <Link href="/shop/dispatches" className="block px-3 py-2 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white">Shop Dispatches</Link>
          <Link href="/shop/payments" className="block px-3 py-2 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white">Record Payments</Link>
        </nav>
      </aside>
      <main className="flex-1 p-8">{children}</main>
    </div>
  );
}
