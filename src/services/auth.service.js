import { apiClient } from "./apiClient.js";

export const signupRequest = (payload, signal) =>
  apiClient.post("/auth/signup", payload, { signal });

export const loginRequest = (payload, signal) =>
  apiClient.post("/auth/login", payload, { signal });

export const logoutRequest = () =>
  apiClient.post("/auth/logout");

export const fetchProfile = (signal) =>
  apiClient.get("/auth/me", { signal });

export const fetchServerHealth = (signal) =>
  apiClient.get("/health", { signal });
