'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useUIStore } from '../../store/useUIStore';
import {
  LayoutDashboard, Package, Store, Users, CreditCard,
  Receipt, BarChart3, Settings, X, Warehouse,
  ShoppingBag, UserCircle, ArrowLeftRight
} from 'lucide-react';

interface NavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
  id: string;
  badge?: string;
}

interface NavSection {
  label: string;
  items: NavItem[];
}

const NAV_SECTIONS: NavSection[] = [
  {
    label: 'Overview',
    items: [
      {
        href: '/admin/dashboard',
        label: 'Dashboard',
        id: 'nav-admin-dashboard',
        icon: <LayoutDashboard size={16} />,
      },
    ],
  },
  {
    label: 'Operations',
    items: [
      {
        href: '/admin/warehouse',
        label: 'Warehouse',
        id: 'nav-admin-warehouse',
        icon: <Warehouse size={16} />,
      },
      {
        href: '/admin/shops',
        label: 'Shops & Dispatch',
        id: 'nav-admin-shops',
        icon: <Store size={16} />,
      },
      {
        href: '/admin/client',
        label: 'Clients',
        id: 'nav-admin-clients',
        icon: <Users size={16} />,
      },
    ],
  },
  {
    label: 'Finance',
    items: [
      {
        href: '/admin/credit',
        label: 'Credit',
        id: 'nav-admin-credit',
        icon: <CreditCard size={16} />,
      },
      {
        href: '/admin/expenses',
        label: 'Expenses',
        id: 'nav-admin-expenses',
        icon: <Receipt size={16} />,
      },
      {
        href: '/admin/goodsReturn',
        label: 'Goods Return',
        id: 'nav-admin-goodsreturn',
        icon: <ArrowLeftRight size={16} />,
      },
    ],
  },
  {
    label: 'Analytics',
    items: [
      {
        href: '/admin/reports',
        label: 'Reports',
        id: 'nav-admin-reports',
        icon: <BarChart3 size={16} />,
      },
    ],
  },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const { isMobileSidebarOpen, closeMobileSidebar } = useUIStore();

  return (
    <>
      {/* Mobile Overlay */}
      <div
        className={`sidebar-overlay ${isMobileSidebarOpen ? 'open' : ''}`}
        onClick={closeMobileSidebar}
      />

      <aside className={`sidebar ${isMobileSidebarOpen ? 'open' : ''}`}>
        {/* Close Button (mobile) */}
        <button
          onClick={closeMobileSidebar}
          className="sidebar-close-btn"
          aria-label="Close sidebar"
        >
          <X size={16} />
        </button>

        {/* Logo */}
        <Link
          href="/admin/warehouse"
          className="sidebar-logo"
          style={{
            textDecoration: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '0rem 0rem',
            minHeight: '74px',
          }}
        >
          <Image
            src="/khushi-nx-logo.png"
            alt="Khushi NX"
            width={180}
            height={55}
            priority
            style={{
              height: '42px',
              width: 'auto',
              maxWidth: '180px',
              objectFit: 'contain',
              filter: 'drop-shadow(0 2px 8px rgba(218, 165, 32, 0.25))',
            }}
          />
        </Link>

        {/* Navigation */}
        <nav className="sidebar-nav">
          {NAV_SECTIONS.map((section) => (
            <div key={section.label}>
              <div className="sidebar-section-label">{section.label}</div>
              {section.items.map((item) => {
                const isActive =
                  pathname === item.href ||
                  pathname.startsWith(item.href + '/');
                return (
                  <Link
                    key={item.href}
                    id={item.id}
                    href={item.href}
                    className={`nav-link${isActive ? ' active' : ''}`}
                    onClick={closeMobileSidebar}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                    {item.badge && (
                      <span className="nav-badge">{item.badge}</span>
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Footer */}
        <div className="sidebar-footer">
          <Link href="/admin/settings" className={`nav-link${pathname.startsWith('/admin/settings') ? ' active' : ''}`} id="nav-admin-settings">
            <Settings size={16} />
            <span>Settings</span>
          </Link>
          <div className="sidebar-version">
            <div style={{ fontWeight: 600, marginBottom: '1px' }}>WMS v1.0</div>
            <div>Phase 1 — Admin</div>
          </div>
        </div>
      </aside>
    </>
  );
}
