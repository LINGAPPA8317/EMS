/**
 * Leave type labels and badge variants.
 */
export const LEAVE_TYPES = Object.freeze(['casual', 'sick', 'earned', 'unpaid']);

export const LEAVE_TYPE_LABELS = {
  casual: 'Casual Leave',
  sick: 'Sick Leave',
  earned: 'Earned Leave',
  unpaid: 'Unpaid Leave',
};

export const LEAVE_STATUS_LABELS = {
  pending: 'Pending',
  approved: 'Approved',
  rejected: 'Rejected',
};

export const LEAVE_STATUS_BADGE_VARIANTS = {
  pending: 'warning',
  approved: 'success',
  rejected: 'error',
};

export const LEAVE_TYPE_BADGE_VARIANTS = {
  casual: 'neutral',
  sick: 'error',
  earned: 'success',
  unpaid: 'warning',
};
