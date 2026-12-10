import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  fetchInfraMetrics,
  fetchScaleStats,
  fetchUserDetail,
  fetchUsersList
} from "../services/users.service.js";
import { hasActiveSession } from "../utils/storage.js";

const INFRA_REFRESH_MS = 30 * 1000;

export const useInfraMetricsQuery = (autoRefresh = true) =>
  useQuery({
    queryKey: ["infra", "overview"],
    queryFn: async ({ signal }) => {
      const res = await fetchInfraMetrics(signal);
      return res.data;
    },
    enabled: hasActiveSession(),
    refetchInterval: autoRefresh ? INFRA_REFRESH_MS : false
  });

export const useScaleStatsQuery = () =>
  useQuery({
    queryKey: ["users", "stats"],
    queryFn: async ({ signal }) => {
      const res = await fetchScaleStats(signal);
      return res.data;
    },
    enabled: hasActiveSession(),
    staleTime: 15 * 1000
  });

export const useUsersListQuery = ({ limit = 20, cursor = null, search = "" }) =>
  useQuery({
    queryKey: ["users", "list", { limit, cursor, search }],
    queryFn: async ({ signal }) => {
      const res = await fetchUsersList({ limit, cursor, search }, signal);
      return res.data;
    },
    enabled: hasActiveSession(),
    placeholderData: keepPreviousData
  });

export const useUserDetailQuery = (userId) =>
  useQuery({
    queryKey: ["users", "detail", userId],
    queryFn: async ({ signal }) => {
      const res = await fetchUserDetail(userId, signal);
      return res.data;
    },
    enabled: hasActiveSession() && Boolean(userId)
  });
