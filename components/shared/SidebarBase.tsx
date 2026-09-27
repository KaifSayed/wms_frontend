'use client';

import Link from 'next/link';
import Image from 'next/image';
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
      <div className="sidebar-logo" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.25rem 1rem', minHeight: '74px' }}>
        <Image
          src="/khushi-nx-logo.png"
          alt={title || 'Khushi NX'}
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
        <div>Phase 1 — WMS</div>
      </div>
    </aside>
    </>
  );
}
