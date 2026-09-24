import WarehouseSidebar from '../../components/warehouse/WarehouseSidebar';
import TopNav from '../../components/shared/TopNav';

export default function WarehouseLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <WarehouseSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopNav />
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
