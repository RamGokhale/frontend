import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar.jsx";
import { DashboardSkeleton } from "../components/Skeletons.jsx";
import TransactionTable from "../components/TransactionTable.jsx";
import WalletCard from "../components/WalletCard.jsx";
import { useProfileQuery, useSignOut } from "../hooks/useAuth.js";
import { useWalletQuery } from "../hooks/useWallet.js";

export default function DashboardPage() {
  const queryClient = useQueryClient();
  const signOut = useSignOut();

  const profileQuery = useProfileQuery();
  const walletQuery = useWalletQuery();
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
  };

  if (!profileQuery.data && profileQuery.isLoading) {
    return <DashboardSkeleton />;
  }

  const syncing = profileQuery.isFetching || walletQuery.isFetching;
  const errorMessage = profileQuery.error?.message || walletQuery.error?.message;

  return (
    <div className="mx-auto min-h-screen w-full max-w-5xl space-y-6 px-4 py-8">
      <Navbar
        user={profileQuery.data}
        syncing={syncing}
        onRefresh={handleRefresh}
        onSignOut={signOut}
      />

      {errorMessage && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-5 py-3 text-sm text-rose-700">
          {errorMessage}
        </div>
      )}

      {banner?.type === "signup" && (
        <div className="rounded-2xl border border-indigo-200 bg-indigo-50 px-5 py-3 text-xs text-indigo-800">
          Account created! Click <span className="font-semibold">Sign Out</span> and log in to claim your first{" "}
          <span className="font-semibold">+10 daily coins</span>.
        </div>
      )}

      {banner?.type === "login" && banner.dailyReward?.awarded && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm font-medium text-emerald-800">
          Daily login reward unlocked:{" "}
          <span className="font-bold">+{banner.dailyReward.coinsEarned} Coins</span> added to your wallet!
        </div>
      )}

      {banner?.type === "login" && banner.dailyReward && !banner.dailyReward.awarded && (
        <div className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-xs text-slate-500 shadow-sm">
          Today&apos;s daily 10-coin login reward is already claimed. Come back tomorrow (UTC) for more!
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        <WalletCard
          balance={walletQuery.data?.balance ?? profileQuery.data?.walletBalance}
          loading={!walletQuery.data && !profileQuery.data && syncing}
        />

        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Account &amp; Scale
            </p>
            <p className="mt-2 text-lg font-bold text-slate-900">httpOnly Session</p>
            <p className="mt-1 text-xs text-slate-500">
              Protected by JWT cookie + MSSQL transactional ledger.
            </p>
          </div>
          <Link
            to="/explorer"
            className="mt-4 inline-flex items-center justify-center rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
          >
            Open Cloud &amp; 1M Monitor ➔
          </Link>
        </div>
      </div>

      <TransactionTable
        transactions={walletQuery.data?.transactions || []}
        loading={!walletQuery.data && walletQuery.isFetching}
      />
    </div>
  );
}
