'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { useUIStore } from '../../store/useUIStore';
import { X } from 'lucide-react';

interface NavItem {
  href: string;
  label: string;
  icon: string;
  id: string;
}

interface SidebarProps {
  title: string;
  subtitle: string;
  logoLetter: string;
  logoGradient: string;
  items: NavItem[];
  sectionLabel?: string;
}

export default function SidebarBase({
  title, subtitle, logoLetter, logoGradient, items, sectionLabel,
}: SidebarProps) {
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
      {/* Logo */}
      <div className="sidebar-logo">
        <div
          className="sidebar-logo-mark"
          style={{ background: logoGradient }}
        >
          {logoLetter}
        </div>
        <div>
          <div className="sidebar-logo-text">{title}</div>
          <div className="sidebar-logo-sub">{subtitle}</div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        {sectionLabel && (
          <div className="sidebar-section-label">{sectionLabel}</div>
        )}
        {items.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
          return (
            <Link
              key={item.href}
              id={item.id}
              href={item.href}
              className={`nav-link${isActive ? ' active' : ''}`}
            >
              <span dangerouslySetInnerHTML={{ __html: item.icon }} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div style={{
        padding: '0.75rem 1rem',
        borderTop: '1px solid var(--clr-border)',
        fontSize: '0.6875rem',
        color: 'var(--clr-text-muted)',
      }}>
        <div style={{ fontWeight: 600, marginBottom: '1px' }}>WMS v1.0</div>
        <div>Phase 1 — Nexcore Alliance</div>
      </div>
    </aside>
    </>
  );
}
