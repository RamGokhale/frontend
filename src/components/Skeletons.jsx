export function SkeletonBox({ className = "" }) {
  return <div className={`animate-pulse rounded-lg bg-slate-800/80 ${className}`} />;
}

export function AuthCardSkeleton() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/90 p-7 shadow-2xl space-y-5">
        <div className="flex flex-col items-center space-y-3">
          <SkeletonBox className="h-12 w-12 rounded-xl" />
          <SkeletonBox className="h-6 w-40" />
          <SkeletonBox className="h-4 w-56" />
        </div>
        <div className="space-y-4 pt-2">
          <SkeletonBox className="h-11 w-full rounded-xl" />
          <SkeletonBox className="h-11 w-full rounded-xl" />
          <SkeletonBox className="h-11 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export function TransactionRowsSkeleton({ rows = 4 }) {
  return (
    <div className="space-y-3 p-6">
      {Array.from({ length: rows }).map((_, idx) => (
        <SkeletonBox key={idx} className="h-11 w-full rounded-xl" />
      ))}
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="mx-auto min-h-screen w-full max-w-4xl space-y-6 px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/90 px-6 py-4">
        <div className="flex items-center gap-3">
          <SkeletonBox className="h-10 w-10 rounded-xl" />
          <div className="space-y-2">
            <SkeletonBox className="h-5 w-44" />
            <SkeletonBox className="h-3.5 w-36" />
          </div>
        </div>
        <div className="flex gap-3">
          <SkeletonBox className="h-9 w-28 rounded-xl" />
          <SkeletonBox className="h-9 w-28 rounded-xl" />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-6 md:col-span-2 space-y-3">
          <SkeletonBox className="h-3.5 w-28" />
          <SkeletonBox className="h-10 w-40" />
          <SkeletonBox className="h-3.5 w-64" />
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-6 space-y-3">
          <SkeletonBox className="h-3.5 w-32" />
          <SkeletonBox className="h-4 w-36" />
          <SkeletonBox className="h-4 w-24" />
          <SkeletonBox className="h-4 w-20" />
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/90">
        <div className="border-b border-slate-800 px-6 py-4 space-y-2">
          <SkeletonBox className="h-5 w-48" />
          <SkeletonBox className="h-3.5 w-36" />
        </div>
        <TransactionRowsSkeleton rows={4} />
      </div>
    </div>
  );
}
