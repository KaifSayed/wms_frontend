/**
 * WMS Utility Formatters
 * Currency (INR), Date/Time, Percentage, and Status helpers
 * All monetary values in Indian Rupees (₹) per PLAN.md Golden Rule #6
 */

// ---------------------------------------------------------------------------
// Currency — Indian Rupee
// Format: ₹ X,XX,XXX
// ---------------------------------------------------------------------------
export const formatINR = (amount: number = 0): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
};

export const formatCurrencyINR = formatINR;

/** Short format: 1,23,456 → ₹1.23L | 12,345 → ₹12.3K */
export const formatINRShort = (amount: number = 0): string => {
  if (Math.abs(amount) >= 100000) {
    return `₹${(amount / 100000).toFixed(1)}L`;
  }
  if (Math.abs(amount) >= 1000) {
    return `₹${(amount / 1000).toFixed(1)}K`;
  }
  return formatINR(amount);
};

// ---------------------------------------------------------------------------
// Date & Time
// ---------------------------------------------------------------------------
export const formatDate = (date: string | Date | null | undefined): string => {
  if (!date) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(date));
};

export const formatDateTime = (date: string | Date | null | undefined): string => {
  if (!date) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
};

/** ISO date string for input[type="date"] */
export const toInputDate = (date: string | Date | null | undefined): string => {
  if (!date) return '';
  return new Date(date).toISOString().substring(0, 10);
};

/** Relative time (e.g. "3 days ago") */
export const formatRelative = (date: string | Date | null | undefined): string => {
  if (!date) return '—';
  const diff = Date.now() - new Date(date).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 30) return `${days} days ago`;
  if (days < 365) return `${Math.floor(days / 30)} months ago`;
  return `${Math.floor(days / 365)} years ago`;
};

// ---------------------------------------------------------------------------
// Number / Percentage
// ---------------------------------------------------------------------------
export const formatNumber = (n: number = 0): string =>
  new Intl.NumberFormat('en-IN').format(n);

export const formatPercent = (n: number = 0, decimals = 1): string =>
  `${n.toFixed(decimals)}%`;

// ---------------------------------------------------------------------------
// Status Helpers — maps to CSS badge classes
// ---------------------------------------------------------------------------
type DispatchStatus = 'Pending' | 'Partial' | 'Paid' | 'Overdue';
type CreditScore = 'Excellent' | 'Good' | 'Average' | 'Poor' | 'Blocked';
type ExpenseStatus = 'Pending' | 'Approved' | 'Rejected' | 'Paid';
type CreditStatus = 'Active' | 'Closed' | 'Overdue' | 'Defaulted';

export const dispatchStatusBadge: Record<DispatchStatus, string> = {
  Pending: 'badge-warning',
  Partial: 'badge-info',
  Paid: 'badge-success',
  Overdue: 'badge-danger',
};

export const creditScoreBadge: Record<CreditScore, string> = {
  Excellent: 'badge-success',
  Good: 'badge-info',
  Average: 'badge-warning',
  Poor: 'badge-danger',
  Blocked: 'badge-neutral',
};

export const expenseStatusBadge: Record<ExpenseStatus, string> = {
  Pending: 'badge-warning',
  Approved: 'badge-info',
  Rejected: 'badge-danger',
  Paid: 'badge-success',
};

export const creditStatusBadge: Record<CreditStatus, string> = {
  Active: 'badge-success',
  Closed: 'badge-neutral',
  Overdue: 'badge-danger',
  Defaulted: 'badge-danger',
};

// ---------------------------------------------------------------------------
// Stock Level Helper
// ---------------------------------------------------------------------------
export const stockLevelLabel = (
  current: number,
  threshold = 10
): { label: string; badgeClass: string } => {
  if (current <= 0) return { label: 'Out of Stock', badgeClass: 'badge-danger' };
  if (current <= threshold) return { label: 'Low Stock', badgeClass: 'badge-warning' };
  return { label: 'In Stock', badgeClass: 'badge-success' };
};

// ---------------------------------------------------------------------------
// Code formatter — WMS-DSP-0001 style
// ---------------------------------------------------------------------------
export const padCode = (n: number): string => String(n).padStart(4, '0');
