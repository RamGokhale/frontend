import { SkeletonBox } from "./Skeletons.jsx";

export default function WalletCard({ balance, loading }) {
  return (
    <div className="rounded-2xl border border-amber-500/30 bg-gradient-to-br from-amber-500/15 via-slate-900 to-slate-900 p-6 md:col-span-2">
      <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
        Wallet Balance
      </p>
      {loading ? (
        <SkeletonBox className="mt-3 h-10 w-36" />
      ) : (
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-4xl font-extrabold text-white">{balance ?? 0}</span>
          <span className="text-base font-semibold text-amber-400">Coins</span>
        </div>
      )}
      <p className="mt-2 text-xs text-slate-400">
        Earn +10 coins automatically on your first login every UTC day.
      </p>
    </div>
  );
}
