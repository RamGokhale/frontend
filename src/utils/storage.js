const TOKEN_KEY = "coinvault_token";
const CACHE_KEY = "coinvault_swr_cache";

export const getToken = () => localStorage.getItem(TOKEN_KEY) || "";

export const setToken = (token) => {
  localStorage.setItem(TOKEN_KEY, token);
};

export const getCachedSession = () => {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const setCachedSession = (data) => {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(data));
  } catch {
    return;
  }
};

export const clearSessionStorage = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(CACHE_KEY);
};
