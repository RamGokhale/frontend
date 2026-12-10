export function SkeletonBox({ className = "" }) {
  return <div className={`animate-pulse rounded-lg bg-slate-200 ${className}`} />;
}

export function AuthCardSkeleton() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-md space-y-5 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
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
    <div className="mx-auto min-h-screen w-full max-w-5xl space-y-6 px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-6 py-4">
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
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 md:col-span-2">
          <SkeletonBox className="h-3.5 w-28" />
          <SkeletonBox className="h-10 w-40" />
          <SkeletonBox className="h-3.5 w-64" />
        </div>
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6">
          <SkeletonBox className="h-3.5 w-32" />
          <SkeletonBox className="h-4 w-36" />
          <SkeletonBox className="h-4 w-24" />
        </div>
      </div>
    </div>
  );
}
