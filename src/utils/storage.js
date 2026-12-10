const CACHE_KEY = "coinvault_swr_cache";

export const getCachedSession = () => {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const hasActiveSession = () => Boolean(getCachedSession()?.user);

export const setCachedSession = (data) => {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(data));
  } catch {
    return;
  }
};

export const clearSessionStorage = () => {
  localStorage.removeItem(CACHE_KEY);
};
