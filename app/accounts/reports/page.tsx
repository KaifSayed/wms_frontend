import Link from 'next/link';

export default function ReportsPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-2">Financial & Inventory Reports</h1>
      <p className="text-slate-400 mb-6">Comprehensive sales, outstanding, and inventory analytics.</p>
      <div className="flex gap-4">
        <Link href="/accounts/reports/daily" className="px-4 py-2 bg-slate-800 rounded-lg text-white hover:bg-slate-700">Daily Summary</Link>
        <Link href="/accounts/reports/weekly" className="px-4 py-2 bg-slate-800 rounded-lg text-white hover:bg-slate-700">Weekly Aggregation</Link>
        <Link href="/accounts/reports/monthly" className="px-4 py-2 bg-slate-800 rounded-lg text-white hover:bg-slate-700">Monthly Statement</Link>
      </div>
    </div>
  );
}
