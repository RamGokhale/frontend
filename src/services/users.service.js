import { apiClient } from "./apiClient.js";

export const fetchScaleStats = (signal) =>
  apiClient.get("/users/stats", { signal });

export const fetchInfraMetrics = (signal) =>
  apiClient.get("/metrics/overview", { signal });

export const fetchUsersList = ({ limit = 20, cursor, search }, signal) =>
  apiClient.get("/users", {
    params: {
      limit,
      ...(cursor ? { cursor } : {}),
      ...(search ? { search } : {})
    },
    signal
  });

export const fetchUserDetail = (userId, signal) =>
  apiClient.get(`/users/${userId}`, { signal });
