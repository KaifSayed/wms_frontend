'use client';

import SidebarBase from '../shared/SidebarBase';

const ACCOUNTS_NAV = [
  {
    href: '/accounts/dashboard', label: 'Dashboard', id: 'nav-acc-dashboard',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>',
  },
  {
    href: '/accounts/credit', label: 'Credit Records', id: 'nav-acc-credit',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 14s-4 0-4-4 4-4 4-4h6s4 0 4 4-4 4-4 4H9z"/><line x1="9" y1="10" x2="15" y2="10"/></svg>',
  },
  {
    href: '/accounts/expenses', label: 'Expenses', id: 'nav-acc-expenses',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>',
  },
  {
    href: '/accounts/reports', label: 'Reports', id: 'nav-acc-reports',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>',
  },
  {
    href: '/clients', label: 'Clients', id: 'nav-acc-clients',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  },
];

export default function AccountsSidebar() {
  return (
    <SidebarBase
      title="Accounts Hub"
      subtitle="Accountant"
      logoLetter="₹"
      logoGradient="linear-gradient(135deg, #f59e0b, #ef4444)"
      items={ACCOUNTS_NAV}
      sectionLabel="Finance"
    />
  );
}
