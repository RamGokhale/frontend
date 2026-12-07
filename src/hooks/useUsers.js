import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { fetchScaleStats, fetchUserDetail, fetchUsersList } from "../services/users.service.js";
import { getToken } from "../utils/storage.js";

export const useScaleStatsQuery = () => {
  const token = getToken();
  return useQuery({
    queryKey: ["users", "stats"],
    queryFn: async ({ signal }) => {
      const res = await fetchScaleStats(signal);
      return res.data;
    },
    enabled: Boolean(token),
    staleTime: 15 * 1000
  });
};

export const useUsersListQuery = ({ limit = 20, cursor = null, search = "" }) => {
  const token = getToken();
  return useQuery({
    queryKey: ["users", "list", { limit, cursor, search }],
    queryFn: async ({ signal }) => {
      const res = await fetchUsersList({ limit, cursor, search }, signal);
      return res.data;
    },
    enabled: Boolean(token),
    placeholderData: keepPreviousData
  });
};

export const useUserDetailQuery = (userId) => {
  const token = getToken();
  return useQuery({
    queryKey: ["users", "detail", userId],
    queryFn: async ({ signal }) => {
      const res = await fetchUserDetail(userId, signal);
      return res.data;
    },
    enabled: Boolean(token) && Boolean(userId)
  });
};
