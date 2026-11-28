export const DEPARTMENTS = Object.freeze([
  'Engineering',
  'Human Resources',
  'Finance',
  'Sales',
  'Marketing',
  'Operations',
  'IT Support',
  'Product',
]);

export const EMPLOYMENT_STATUSES = Object.freeze([
  'active',
  'probation',
  'on_leave',
  'resigned',
  'terminated',
]);

export const EMPLOYMENT_STATUS_LABELS = {
  active: 'Active',
  probation: 'Probation',
  on_leave: 'On Leave',
  resigned: 'Resigned',
  terminated: 'Terminated',
};

export const EMPLOYMENT_STATUS_BADGE_VARIANTS = {
  active: 'success',
  probation: 'warning',
  on_leave: 'neutral',
  resigned: 'error',
  terminated: 'error',
};

export const formatDateInput = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().split('T')[0];
};

export const formatDisplayDate = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString();
};
