import { SkeletonBox } from "./Skeletons.jsx";

export default function WalletCard({ balance, loading }) {
  return (
    <div className="rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-600 via-indigo-700 to-slate-900 p-6 text-white shadow-md md:col-span-2">
      <p className="text-xs font-semibold uppercase tracking-wider text-indigo-200">
        Wallet Balance
      </p>
      {loading ? (
        <SkeletonBox className="mt-3 h-10 w-36 bg-indigo-500/40" />
      ) : (
        <div className="mt-2 flex items-baseline gap-2">
          <span className="font-mono text-4xl font-extrabold tracking-tight text-white">
            {balance ?? 0}
          </span>
          <span className="text-base font-semibold text-amber-300">Coins</span>
        </div>
      )}
      <p className="mt-2.5 text-xs text-indigo-100/90">
        Earn +10 coins automatically on your first login every UTC day.
      </p>
    </div>
  );
}
