const KEY = "xeuj_admin_token";

export const setAdminToken = (token) => {
  try {
    localStorage.setItem(KEY, token);
  } catch {}
};

export const clearAdminToken = () => {
  try {
    localStorage.removeItem(KEY);
  } catch {}
};

export const getAdminToken = () => {
  try {
    const token = localStorage.getItem(KEY);
    if (!token) return null;

    const body = token.split(".")[0].replace(/-/g, "+").replace(/_/g, "/");
    const { exp } = JSON.parse(atob(body));

    if (!exp || exp < Date.now()) {
      clearAdminToken();
      return null;
    }

    return token;
  } catch {
    return null;
  }
};

export const adminAuthHeaders = () => {
  const token = getAdminToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};