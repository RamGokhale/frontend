const API_BASE = import.meta.env.VITE_API_BASE_URL || "/api";

async function request(endpoint, { method = "GET", body, token } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const error = new Error(data?.message || `Request failed (${response.status})`);
    error.statusCode = response.status;
    throw error;
  }

  return data;
}

export const signupUser = (payload) =>
  request("/auth/signup", { method: "POST", body: payload });

export const loginUser = (payload) =>
  request("/auth/login", { method: "POST", body: payload });

export const getProfile = (token) =>
  request("/auth/me", { token });

export const getWallet = (token) =>
  request("/wallet", { token });

export const getServerHealth = () =>
  request("/health");
