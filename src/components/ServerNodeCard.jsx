import { SkeletonBox } from "./Skeletons.jsx";

export default function ServerNodeCard({ serverInfo, loading }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-6">
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
        Active Backend Node
      </p>
      {loading ? (
        <div className="mt-3 space-y-2">
          <SkeletonBox className="h-4 w-36" />
          <SkeletonBox className="h-3.5 w-24" />
          <SkeletonBox className="h-3.5 w-20" />
        </div>
      ) : serverInfo ? (
        <div className="mt-3 space-y-1.5 text-xs text-slate-300">
          <p className="truncate font-mono text-emerald-400">{serverInfo.hostname}</p>
          <p>
            Port: <span className="font-mono text-white">{serverInfo.port}</span>
          </p>
          <p>
            PID: <span className="font-mono text-white">{serverInfo.processId}</span>
          </p>
        </div>
      ) : (
        <p className="mt-3 text-xs text-slate-500">Node status unavailable</p>
      )}
    </div>
  );
}
