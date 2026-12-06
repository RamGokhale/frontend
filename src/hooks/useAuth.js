import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import {
  fetchProfile,
  fetchServerHealth,
  loginRequest,
  signupRequest
} from "../services/auth.service.js";
import {
  clearSessionStorage,
  getCachedSession,
  getToken,
  setCachedSession,
  setToken
} from "../utils/storage.js";

export const useProfileQuery = () => {
  const token = getToken();
  return useQuery({
    queryKey: ["auth", "profile"],
    queryFn: async ({ signal }) => {
      const res = await fetchProfile(signal);
      const prev = getCachedSession() || {};
      setCachedSession({ ...prev, user: res.data });
      return res.data;
    },
    enabled: Boolean(token),
    initialData: () => getCachedSession()?.user || undefined
  });
};

export const useServerHealthQuery = () => {
  const token = getToken();
  return useQuery({
    queryKey: ["server", "health"],
    queryFn: async ({ signal }) => {
      const res = await fetchServerHealth(signal);
      const prev = getCachedSession() || {};
      setCachedSession({ ...prev, serverInfo: res.data });
      return res.data;
    },
    enabled: Boolean(token),
    staleTime: 10 * 1000,
    initialData: () => getCachedSession()?.serverInfo || undefined
  });
};

export const useLoginMutation = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (payload) => loginRequest(payload),
    onSuccess: (res) => {
      const { user, accessToken, dailyReward } = res.data;
      setToken(accessToken);
      setCachedSession({
        user,
        wallet: { balance: user.walletBalance ?? 0, transactions: [] }
      });
      queryClient.setQueryData(["auth", "profile"], user);
      queryClient.setQueryData(["auth", "banner"], { type: "login", dailyReward });
      queryClient.invalidateQueries({ queryKey: ["wallet"] });
      navigate("/dashboard", { replace: true });
    }
  });
};

export const useSignupMutation = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (payload) => signupRequest(payload),
    onSuccess: (res) => {
      const { user, accessToken } = res.data;
      setToken(accessToken);
      setCachedSession({
        user,
        wallet: { balance: user.walletBalance ?? 0, transactions: [] }
      });
      queryClient.setQueryData(["auth", "profile"], user);
      queryClient.setQueryData(["auth", "banner"], { type: "signup" });
      queryClient.invalidateQueries({ queryKey: ["wallet"] });
      navigate("/dashboard", { replace: true });
    }
  });
};

export const useSignOut = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return () => {
    clearSessionStorage();
    queryClient.clear();
    navigate("/login", { replace: true });
  };
};
