'use client';

import SidebarBase from '../shared/SidebarBase';

const SHOP_NAV = [
  {
    href: '/shop/dashboard', label: 'Dashboard', id: 'nav-shop-dashboard',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>',
  },
  {
    href: '/shop/dispatches', label: 'My Dispatches', id: 'nav-shop-dispatches',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>',
  },
  {
    href: '/shop/payments', label: 'Payments', id: 'nav-shop-payments',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>',
  },
  {
    href: '/shop/payments/new', label: 'Record Payment', id: 'nav-shop-new-payment',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>',
  },
];

export default function ShopSidebar() {
  return (
    <SidebarBase
      title="Shop Hub"
      subtitle="Shop Manager"
      logoLetter="S"
      logoGradient="linear-gradient(135deg, #3b82f6, #6366f1)"
      items={SHOP_NAV}
      sectionLabel="Shop Operations"
    />
  );
}
