// The sign-in kept between visits. Storage can be edited or damaged, so a
// session that cannot be read counts as signed out.
export const getToken = () => localStorage.getItem('token');

export const readSession = () => {
  try {
    const user = JSON.parse(localStorage.getItem('user'));
    return getToken() && user ? user : null;
  } catch {
    return null;
  }
};

export const saveSession = ({ token, user }) => {
  if (token) localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
};

export const clearSession = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};
