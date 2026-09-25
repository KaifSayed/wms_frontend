'use client';

import SidebarBase from '../shared/SidebarBase';

const WAREHOUSE_NAV = [
  {
    href: '/warehouse/dashboard', label: 'Dashboard', id: 'nav-wh-dashboard',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>',
  },
  {
    href: '/warehouse/products', label: 'Products Catalogue', id: 'nav-wh-products',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>',
  },
  {
    href: '/warehouse/stock', label: 'Stock Overview', id: 'nav-wh-stock',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>',
  },
  {
    href: '/warehouse/dispatches', label: 'Dispatches', id: 'nav-wh-dispatches',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>',
  },
];

export default function WarehouseSidebar() {
  return (
    <SidebarBase
      title="Warehouse Hub"
      subtitle="Warehouse Manager"
      logoLetter="W"
      logoGradient="linear-gradient(135deg, #10b981, #059669)"
      items={WAREHOUSE_NAV}
      sectionLabel="Operations"
    />
  );
}
