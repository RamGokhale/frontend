import axios from "axios";
import { clearSessionStorage } from "../utils/storage.js";

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api",
  timeout: 10000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json"
  }
});

apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (axios.isCancel(error)) {
      return Promise.reject(error);
    }

    const statusCode = error.response?.status;
    const isAuthAttempt =
      error.config?.url?.includes("/auth/login") ||
      error.config?.url?.includes("/auth/signup");

    if (statusCode === 401 && !isAuthAttempt) {
      clearSessionStorage();
    }

    const formatted = new Error(
      error.response?.data?.message || error.message || "Request failed"
    );
    formatted.statusCode = statusCode;
    return Promise.reject(formatted);
  }
);
