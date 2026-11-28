export const ROLES = Object.freeze({
  ADMIN: 'admin',
  HR: 'hr',
  EMPLOYEE: 'employee',
});

export const ROLE_LABELS = {
  [ROLES.ADMIN]: 'Admin',
  [ROLES.HR]: 'HR',
  [ROLES.EMPLOYEE]: 'Employee',
};

export const ROLE_BADGE_VARIANTS = {
  [ROLES.ADMIN]: 'error',
  [ROLES.HR]: 'warning',
  [ROLES.EMPLOYEE]: 'neutral',
};
