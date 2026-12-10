import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import Navbar from "../components/Navbar.jsx";
import { SkeletonBox, TransactionRowsSkeleton } from "../components/Skeletons.jsx";
import TransactionTable from "../components/TransactionTable.jsx";
import { useProfileQuery, useSignOut } from "../hooks/useAuth.js";
import {
  useInfraMetricsQuery,
  useScaleStatsQuery,
  useUserDetailQuery,
  useUsersListQuery
} from "../hooks/useUsers.js";
import { formatUtcDateTime } from "../utils/formatters.js";

const LIMIT = 20;

const MetricCard = ({ label, value, subtext, accent = "text-slate-900", loading }) => (
  <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{label}</p>
    {loading ? (
      <SkeletonBox className="mt-3 h-8 w-28" />
    ) : (
      <p className={`mt-2 font-mono text-2xl font-bold ${accent}`}>{value}</p>
    )}
    <p className="mt-1.5 truncate text-xs text-slate-500">{subtext}</p>
  </div>
);

export default function ExplorerPage() {
  const queryClient = useQueryClient();
  const signOut = useSignOut();

  const [searchInput, setSearchInput] = useState("");
  const [activeSearch, setActiveSearch] = useState("");
  const [cursorStack, setCursorStack] = useState([null]);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [autoRefresh, setAutoRefresh] = useState(true);

  const currentCursor = cursorStack[cursorStack.length - 1];
  const currentPage = cursorStack.length;

  const profileQuery = useProfileQuery();
  const infraQuery = useInfraMetricsQuery(autoRefresh);
  const statsQuery = useScaleStatsQuery();
  const listQuery = useUsersListQuery({
    limit: LIMIT,
    cursor: currentCursor,
    search: activeSearch
  });
  const detailQuery = useUserDetailQuery(selectedUserId);

  useEffect(() => {
    const errors = [
      profileQuery.error,
      infraQuery.error,
      statsQuery.error,
      listQuery.error,
      detailQuery.error
    ];
    if (errors.some((err) => err?.statusCode === 401)) {
      signOut();
    }
  }, [
    profileQuery.error,
    infraQuery.error,
    statsQuery.error,
    listQuery.error,
    detailQuery.error,
    signOut
  ]);

  const handleRefresh = () => {
    queryClient.invalidateQueries({ queryKey: ["auth", "profile"] });
    queryClient.invalidateQueries({ queryKey: ["infra", "overview"] });
    queryClient.invalidateQueries({ queryKey: ["users"] });
  };

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    setActiveSearch(searchInput.trim());
    setCursorStack([null]);
    setSelectedUserId(null);
  };

  const handleClearSearch = () => {
    setSearchInput("");
    setActiveSearch("");
    setCursorStack([null]);
    setSelectedUserId(null);
  };

  const handleNextPage = () => {
    if (listQuery.data?.nextCursor) {
      setCursorStack((prev) => [...prev, listQuery.data.nextCursor]);
    }
  };

  const handlePrevPage = () => {
    if (cursorStack.length > 1) {
      setCursorStack((prev) => prev.slice(0, -1));
    }
  };

  const infra = infraQuery.data;
  const stats = statsQuery.data;
  const usersData = listQuery.data;
  const syncing =
    profileQuery.isFetching || infraQuery.isFetching || statsQuery.isFetching || listQuery.isFetching;
  const errorMessage = statsQuery.error?.message || listQuery.error?.message || detailQuery.error?.message;

  return (
    <div className="mx-auto min-h-screen w-full max-w-6xl space-y-6 px-4 py-8">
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

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Live AWS Infrastructure &amp; DB Load</h2>
            <p className="text-xs text-slate-500">
              Real CloudWatch ASG, RDS MSSQL, and ALB metrics — matching your AWS Scalable-Live-Report dashboard.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setAutoRefresh((prev) => !prev)}
            className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
              autoRefresh
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border-slate-200 bg-white text-slate-600"
            }`}
          >
            {autoRefresh ? "Live Refresh: ON (30s)" : "Live Refresh: Paused"}
          </button>
        </div>

        {infra && !infra.awsConnected && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-3 text-xs text-amber-800">
            <span className="font-semibold">AWS CloudWatch metrics paused:</span> Attach{" "}
            <span className="font-mono font-semibold">CloudWatchReadOnlyAccess</span> to your EC2 IAM role (
            <span className="font-mono">ec2-ssm-role</span>) to stream live ASG/RDS/ALB numbers here. Current responder node metrics below are still live.
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard
            label="Active EC2 Servers (ALB)"
            value={infra?.awsConnected ? (infra.activeServers ?? "-") : "Live Node"}
            subtext={
              infra?.node
                ? `Responder: ${infra.node.hostname}:${infra.node.port}`
                : "Auto Scaling Group"
            }
            accent="text-emerald-600"
            loading={infraQuery.isLoading}
          />
          <MetricCard
            label="EC2 Cluster CPU"
            value={infra?.awsConnected && infra.ec2CpuPct !== null ? `${infra.ec2CpuPct}%` : `${infra?.resources?.loadAvg1m ?? 0} load`}
            subtext={`Host RAM: ${infra?.resources?.memoryUsedPct ?? 0}% (${infra?.resources?.cpuCount ?? 1} vCPU)`}
            accent="text-indigo-600"
            loading={infraQuery.isLoading}
          />
          <MetricCard
            label="RDS Database CPU"
            value={infra?.awsConnected && infra.rdsCpuPct !== null ? `${infra.rdsCpuPct}%` : "Connected"}
            subtext={`Conns: ${infra?.rdsConnections ?? "-"} • Pool ${infra?.pool?.available ?? 0}/${infra?.pool?.size ?? 0} free`}
            accent="text-amber-600"
            loading={infraQuery.isLoading}
          />
          <MetricCard
            label="ALB Requests (15m)"
            value={infra?.awsConnected && infra.albRequests15m !== null ? infra.albRequests15m.toLocaleString() : "-"}
            subtext={`Avg Latency: ${infra?.albLatencyMs !== null && infra?.albLatencyMs !== undefined ? `${infra.albLatencyMs} ms` : "-"}`}
            accent="text-slate-900"
            loading={infraQuery.isLoading}
          />
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          label="Total Users (DB)"
          value={(stats?.totalUsers ?? 0).toLocaleString()}
          subtext="Instant sys.partitions count"
          loading={statsQuery.isLoading}
        />
        <MetricCard
          label="Coins in Economy"
          value={(stats?.totalCoins ?? 0).toLocaleString()}
          subtext={`${(stats?.totalWallets ?? 0).toLocaleString()} active wallets`}
          accent="text-amber-600"
          loading={statsQuery.isLoading}
        />
        <MetricCard
          label="Wallet Transactions"
          value={(stats?.totalTransactions ?? 0).toLocaleString()}
          subtext="Indexed ledger history"
          accent="text-emerald-600"
          loading={statsQuery.isLoading}
        />
        <MetricCard
          label="1M SQL Query Speed"
          value={`${stats?.dbQueryMs ?? "-"} ms`}
          subtext={stats?.node ? `Served by ${stats.node.hostname}:${stats.node.port}` : "-"}
          accent="text-indigo-600"
          loading={statsQuery.isLoading}
        />
      </section>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-6 py-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-base font-bold text-slate-900">1M Users Directory</h2>
              {usersData?.dbQueryMs !== undefined && (
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                  SQL: {usersData.dbQueryMs} ms
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500">
              Keyset cursor pagination + email prefix index seek. Click any row to inspect wallet transactions.
            </p>
          </div>

          <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="ID (500000) or email prefix (user500)"
              className="w-64 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 placeholder-slate-400 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700"
            >
              Search
            </button>
            {activeSearch && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                Clear
              </button>
            )}
          </form>
        </div>

        {listQuery.isLoading ? (
          <TransactionRowsSkeleton rows={6} />
        ) : !usersData?.users?.length ? (
          <div className="px-6 py-12 text-center text-sm text-slate-500">
            No matching users found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-3 font-semibold">ID</th>
                  <th className="px-6 py-3 font-semibold">Full Name</th>
                  <th className="px-6 py-3 font-semibold">Email</th>
                  <th className="px-6 py-3 font-semibold">Role</th>
                  <th className="px-6 py-3 font-semibold">Wallet</th>
                  <th className="px-6 py-3 font-semibold">Status</th>
                  <th className="px-6 py-3 font-semibold">Created (UTC)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {usersData.users.map((row) => (
                  <tr
                    key={row.id}
                    onClick={() => setSelectedUserId(row.id)}
                    className={`cursor-pointer transition hover:bg-slate-50 ${
                      selectedUserId === row.id ? "bg-indigo-50/70" : ""
                    }`}
                  >
                    <td className="px-6 py-3 font-mono text-xs text-slate-500">#{row.id}</td>
                    <td className="px-6 py-3 font-semibold text-slate-900">{row.fullName}</td>
                    <td className="px-6 py-3 font-mono text-xs text-slate-600">{row.email}</td>
                    <td className="px-6 py-3">
                      <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold uppercase text-indigo-700 ring-1 ring-indigo-200">
                        {row.role}
                      </span>
                    </td>
                    <td className="px-6 py-3 font-mono font-semibold text-amber-600">
                      {row.walletBalance.toLocaleString()}
                    </td>
                    <td className="px-6 py-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          row.isActive
                            ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                            : "bg-rose-50 text-rose-700 ring-1 ring-rose-200"
                        }`}
                      >
                        {row.isActive ? "ACTIVE" : "INACTIVE"}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-xs text-slate-500">
                      {formatUtcDateTime(row.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 px-6 py-4 text-xs text-slate-500">
          <div>
            Page <span className="font-mono font-semibold text-slate-900">{currentPage}</span>
            {currentCursor && (
              <span className="ml-2 font-mono text-slate-400">(cursor &lt; #{currentCursor})</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrevPage}
              disabled={cursorStack.length <= 1 || listQuery.isFetching}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              onClick={handleNextPage}
              disabled={!usersData?.hasMore || listQuery.isFetching}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {selectedUserId && (
        <div className="space-y-4 rounded-2xl border border-indigo-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Inspected User #{selectedUserId}
                {detailQuery.data?.user ? ` — ${detailQuery.data.user.fullName}` : ""}
              </h3>
              {detailQuery.data && (
                <p className="font-mono text-xs text-slate-500">
                  {detailQuery.data.user.email} • Balance:{" "}
                  <span className="font-semibold text-amber-600">
                    {detailQuery.data.user.walletBalance.toLocaleString()} coins
                  </span>{" "}
                  • SQL: {detailQuery.data.dbQueryMs} ms
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => setSelectedUserId(null)}
              className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              Close Inspector
            </button>
          </div>

          <TransactionTable
            transactions={detailQuery.data?.transactions || []}
            loading={detailQuery.isLoading}
          />
        </div>
      )}
    </div>
  );
}
