export const formatDate = (value) => {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  });
};

export const formatDateTime = (value) => {
  if (!value) return '—';
  return new Date(value).toLocaleString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const formatCurrency = (amount) => {
  const num = Number(amount || 0);
  return `₹${num.toLocaleString('en-IN', {
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
};

export const getDaysDifference = (dueDate, referenceDate = new Date()) => {
  const due = new Date(dueDate);
  const ref = new Date(referenceDate);
  const diffMs = due.setHours(0, 0, 0, 0) - ref.setHours(0, 0, 0, 0);
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
};

export const calculateFine = (dueDate, returnDate, settings) => {
  const daysRemaining = getDaysDifference(dueDate, returnDate);
  const overdueDays = Math.max(0, -daysRemaining);
  const chargeableDays = Math.max(0, overdueDays - (settings?.gracePeriodDays || 0));
  const fineAmount = chargeableDays * (settings?.finePerDay || 10);
  return { overdueDays, fineAmount };
};
