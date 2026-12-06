import { apiClient } from "./apiClient.js";

export const fetchWallet = (signal) =>
  apiClient.get("/wallet", { signal });
