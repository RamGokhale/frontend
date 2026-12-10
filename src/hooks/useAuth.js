import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import {
  fetchProfile,
  fetchServerHealth,
  loginRequest,
  logoutRequest,
  signupRequest
} from "../services/auth.service.js";
import {
  clearSessionStorage,
  getCachedSession,
  hasActiveSession,
  setCachedSession
} from "../utils/storage.js";

const syncAuthSuccess = (queryClient, navigate, user, banner) => {
  setCachedSession({
    user,
    wallet: { balance: user.walletBalance ?? 0, transactions: [] }
  });
  queryClient.setQueryData(["auth", "profile"], user);
  queryClient.setQueryData(["auth", "banner"], banner);
  queryClient.invalidateQueries({ queryKey: ["wallet"] });
  navigate("/dashboard", { replace: true });
};

export const useProfileQuery = () =>
  useQuery({
    queryKey: ["auth", "profile"],
    queryFn: async ({ signal }) => {
      const res = await fetchProfile(signal);
      const prev = getCachedSession() || {};
      setCachedSession({ ...prev, user: res.data });
      return res.data;
    },
    enabled: hasActiveSession(),
    initialData: () => getCachedSession()?.user || undefined
  });

export const useServerHealthQuery = () =>
  useQuery({
    queryKey: ["server", "health"],
    queryFn: async ({ signal }) => {
      const res = await fetchServerHealth(signal);
      const prev = getCachedSession() || {};
      setCachedSession({ ...prev, serverInfo: res.data });
      return res.data;
    },
    enabled: hasActiveSession(),
    staleTime: 10 * 1000,
    initialData: () => getCachedSession()?.serverInfo || undefined
  });

export const useLoginMutation = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (payload) => loginRequest(payload),
    onSuccess: (res) => {
      const { user, dailyReward } = res.data;
      syncAuthSuccess(queryClient, navigate, user, { type: "login", dailyReward });
    }
  });
};

export const useSignupMutation = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (payload) => signupRequest(payload),
    onSuccess: (res) => {
      syncAuthSuccess(queryClient, navigate, res.data.user, { type: "signup" });
    }
  });
};

export const useSignOut = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return async () => {
    await logoutRequest().catch(() => {});
    clearSessionStorage();
    queryClient.clear();
    navigate("/login", { replace: true });
  };
};
