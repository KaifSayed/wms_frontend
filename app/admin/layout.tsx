import AdminSidebar from '../../components/admin/AdminSidebar';
import TopNav from '../../components/shared/TopNav';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <AdminSidebar />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <TopNav />
        <main style={{ flex: 1, overflowY: 'auto', padding: '1.5rem 1.75rem' }}>
          {children}
        </main>
      </div>
    </div>
  );
}
