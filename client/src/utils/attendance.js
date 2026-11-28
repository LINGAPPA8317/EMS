/**
 * Attendance status display labels.
 */
export const ATTENDANCE_STATUS_LABELS = {
  present: 'Present',
  absent: 'Absent',
  late: 'Late',
  half_day: 'Half Day',
};

export const ATTENDANCE_STATUS_BADGE_VARIANTS = {
  present: 'success',
  absent: 'error',
  late: 'warning',
  half_day: 'neutral',
};

/**
 * Formats a Date object or ISO string to a readable time string.
 */
export const formatTime = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

/**
 * Formats a date string (YYYY-MM-DD) for display.
 */
export const formatDateDisplay = (value) => {
  if (!value) return '—';
  const date = new Date(value + 'T00:00:00');
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString();
};
