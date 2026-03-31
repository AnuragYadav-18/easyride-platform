export const getStoredDarkMode = () => {
  try {
    return localStorage.getItem('er_dark') === 'true';
  } catch {
    return false;
  }
};

export const setStoredDarkMode = (dark) => {
  try {
    localStorage.setItem('er_dark', dark ? 'true' : 'false');
  } catch {}
};
