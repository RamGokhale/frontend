import { useQuery } from "@tanstack/react-query";
import { fetchWallet } from "../services/wallet.service.js";
import { getCachedSession, hasActiveSession, setCachedSession } from "../utils/storage.js";

export const useWalletQuery = () =>
  useQuery({
    queryKey: ["wallet"],
    queryFn: async ({ signal }) => {
      const res = await fetchWallet(signal);
      const prev = getCachedSession() || {};
      setCachedSession({ ...prev, wallet: res.data });
      return res.data;
    },
    enabled: hasActiveSession(),
    initialData: () => getCachedSession()?.wallet || undefined
  });
