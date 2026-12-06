import { useQuery } from "@tanstack/react-query";
import { fetchWallet } from "../services/wallet.service.js";
import { getCachedSession, getToken, setCachedSession } from "../utils/storage.js";

export const useWalletQuery = () => {
  const token = getToken();
  return useQuery({
    queryKey: ["wallet"],
    queryFn: async ({ signal }) => {
      const res = await fetchWallet(signal);
      const prev = getCachedSession() || {};
      setCachedSession({ ...prev, wallet: res.data });
      return res.data;
    },
    enabled: Boolean(token),
    initialData: () => getCachedSession()?.wallet || undefined
  });
};
