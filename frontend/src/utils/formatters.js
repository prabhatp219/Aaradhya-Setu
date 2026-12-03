export const BOOKING_STATUSES = ['Pending', 'Confirmed', 'In Progress', 'Completed'];

export const SERVICE_TYPES = [
  'Online Puja',
  'VIP Puja',
  'Chadhava Seva',
  'Havan & Anushthan',
];

export const STATUS_CONFIG = {
  Pending: {
    badge: 'bg-amber-50 text-amber-800 border-amber-200',
    dot: 'bg-amber-500',
    ring: 'ring-amber-500/20',
    stepActive: 'border-amber-500 bg-amber-50 text-amber-900',
    description: 'Awaiting sankalp verification & priest slot',
  },
  Confirmed: {
    badge: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    dot: 'bg-indigo-500',
    ring: 'ring-indigo-500/20',
    stepActive: 'border-indigo-500 bg-indigo-50 text-indigo-900',
    description: 'Temple slot & Acharya assigned',
  },
  'In Progress': {
    badge: 'bg-orange-50 text-orange-800 border-orange-200',
    dot: 'bg-orange-500 animate-pulse',
    ring: 'ring-orange-500/20',
    stepActive: 'border-orange-500 bg-orange-50 text-orange-900',
    description: 'Ritual & Sankalp actively underway',
  },
  Completed: {
    badge: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    dot: 'bg-emerald-500',
    ring: 'ring-emerald-500/20',
    stepActive: 'border-emerald-500 bg-emerald-50 text-emerald-900',
    description: 'Puja completed, video & prasad fulfilled',
  },
};

export function formatINR(amount) {
  const num = Number(amount || 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatDate(dateInput) {
  if (!dateInput) return '—';
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(dateInput) {
  if (!dateInput) return '—';
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'AS';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
