export const getInitials = (name = 'SC') => {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

export const formatCurrency = (amount = 0) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);

export const formatDate = (dateStr) => {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const STATUS_COLORS = {
  Pending: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  Accepted: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
  'In Progress': 'bg-violet-500/15 text-violet-300 border-violet-500/30',
  Delivered: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
  'Revision Requested': 'bg-orange-500/15 text-orange-300 border-orange-500/30',
  Completed: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  Cancelled: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
};
