import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import Navbar from "../components/Navbar.jsx";
import ServerNodeCard from "../components/ServerNodeCard.jsx";
import { DashboardSkeleton } from "../components/Skeletons.jsx";
import TransactionTable from "../components/TransactionTable.jsx";
import WalletCard from "../components/WalletCard.jsx";
import { useProfileQuery, useServerHealthQuery, useSignOut } from "../hooks/useAuth.js";
import { useWalletQuery } from "../hooks/useWallet.js";

export default function DashboardPage() {
  const queryClient = useQueryClient();
  const signOut = useSignOut();

  const profileQuery = useProfileQuery();
  const walletQuery = useWalletQuery();
  const healthQuery = useServerHealthQuery();

  const banner = queryClient.getQueryData(["auth", "banner"]);

  useEffect(() => {
    const isUnauthorized =
      profileQuery.error?.statusCode === 401 || walletQuery.error?.statusCode === 401;
    if (isUnauthorized) {
      signOut();
    }
  }, [profileQuery.error, walletQuery.error, signOut]);

  const handleRefresh = () => {
    queryClient.invalidateQueries({ queryKey: ["auth", "profile"] });
    queryClient.invalidateQueries({ queryKey: ["wallet"] });
    queryClient.invalidateQueries({ queryKey: ["server", "health"] });
  };

  if (!profileQuery.data && profileQuery.isLoading) {
    return <DashboardSkeleton />;
  }

  const syncing = profileQuery.isFetching || walletQuery.isFetching || healthQuery.isFetching;
  const errorMessage = profileQuery.error?.message || walletQuery.error?.message;

  return (
    <div className="mx-auto min-h-screen w-full max-w-4xl space-y-6 px-4 py-8">
      <Navbar
        user={profileQuery.data}
        syncing={syncing}
        onRefresh={handleRefresh}
        onSignOut={signOut}
      />

      {errorMessage && (
        <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 px-5 py-3 text-sm text-rose-300">
          {errorMessage}
        </div>
      )}

      {banner?.type === "signup" && (
        <div className="rounded-2xl border border-indigo-500/40 bg-indigo-500/10 px-5 py-3 text-xs text-indigo-200">
          Account created! Click <span className="font-semibold">Clear Session</span> and log in to claim your first <span className="font-semibold">+10 daily coins</span>.
        </div>
      )}

      {banner?.type === "login" && banner.dailyReward?.awarded && (
        <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 px-5 py-4 text-sm text-emerald-200">
          Daily login reward unlocked: <span className="font-bold">+{banner.dailyReward.coinsEarned} Coins</span> added to your wallet!
        </div>
      )}

      {banner?.type === "login" && banner.dailyReward && !banner.dailyReward.awarded && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 px-5 py-3 text-xs text-slate-400">
          Today&apos;s daily 10-coin login reward is already claimed. Come back tomorrow (UTC) for more!
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        <WalletCard
          balance={walletQuery.data?.balance ?? profileQuery.data?.walletBalance}
          loading={!walletQuery.data && !profileQuery.data && syncing}
        />
        <ServerNodeCard
          serverInfo={healthQuery.data}
          loading={!healthQuery.data && healthQuery.isLoading}
        />
      </div>

      <TransactionTable
        transactions={walletQuery.data?.transactions || []}
        loading={!walletQuery.data && walletQuery.isFetching}
      />
    </div>
  );
}
