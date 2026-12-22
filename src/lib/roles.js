// What each kind of account is called, and the first screen it sees
export const ROLES = {
  freelancer: { label: 'Freelancer', home: '/freelancer/dashboard' },
  associate: { label: 'Company', home: '/company/dashboard' },
  ecs_employee: { label: 'Staff', home: '/staff/dashboard' },
  admin: { label: 'Administrator', home: '/admin/dashboard' },
};

export const FIRST_PASSWORD = '/company/first-password';

// Companies get a temporary password, which they replace before anything else.
export const needsNewPassword = (user) => user.user_type === 'associate' && !user.has_changed_temp_password;

export const homeOf = (user) => (needsNewPassword(user) ? FIRST_PASSWORD : ROLES[user.user_type]?.home || '/');
