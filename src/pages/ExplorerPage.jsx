import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import Navbar from "../components/Navbar.jsx";
import { SkeletonBox, TransactionRowsSkeleton } from "../components/Skeletons.jsx";
import TransactionTable from "../components/TransactionTable.jsx";
import { useProfileQuery, useSignOut } from "../hooks/useAuth.js";
import { useScaleStatsQuery, useUserDetailQuery, useUsersListQuery } from "../hooks/useUsers.js";
import { probeHealthEndpoint } from "../services/users.service.js";
import { formatUtcDateTime } from "../utils/formatters.js";

const LIMIT = 20;

export default function ExplorerPage() {
  const queryClient = useQueryClient();
  const signOut = useSignOut();

  const [searchInput, setSearchInput] = useState("");
  const [activeSearch, setActiveSearch] = useState("");
  const [cursorStack, setCursorStack] = useState([null]);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [probeCount, setProbeCount] = useState(30);
  const [probing, setProbing] = useState(false);
  const [probeSummary, setProbeSummary] = useState(null);

  const currentCursor = cursorStack[cursorStack.length - 1];
  const currentPage = cursorStack.length;

  const profileQuery = useProfileQuery();
  const statsQuery = useScaleStatsQuery();
  const listQuery = useUsersListQuery({
    limit: LIMIT,
    cursor: currentCursor,
    search: activeSearch
  });
  const detailQuery = useUserDetailQuery(selectedUserId);

  useEffect(() => {
    const errors = [profileQuery.error, statsQuery.error, listQuery.error, detailQuery.error];
    if (errors.some((err) => err?.statusCode === 401)) {
      signOut();
    }
  }, [profileQuery.error, statsQuery.error, listQuery.error, detailQuery.error, signOut]);

  const handleRefresh = () => {
    queryClient.invalidateQueries({ queryKey: ["auth", "profile"] });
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

  const handleRunProbe = async () => {
    setProbing(true);
    const startAll = performance.now();
    const latencies = [];
    const nodeHits = {};
    let ok = 0;
    let failed = 0;

    await Promise.all(
      Array.from({ length: probeCount }, async () => {
        const reqStart = performance.now();
        try {
          const res = await probeHealthEndpoint();
          const elapsed = performance.now() - reqStart;
          latencies.push(elapsed);
          ok += 1;
          const nodeKey = `${res.data.hostname}:${res.data.port}`;
          nodeHits[nodeKey] = (nodeHits[nodeKey] || 0) + 1;
        } catch {
          failed += 1;
        }
      })
    );

    const totalMs = Math.max(performance.now() - startAll, 1);
    const sorted = [...latencies].sort((a, b) => a - b);
    const avgMs = sorted.length
      ? Math.round(sorted.reduce((sum, val) => sum + val, 0) / sorted.length)
      : 0;
    const p95Ms = sorted.length
      ? Math.round(sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95))])
      : 0;
    const rps = Math.round((ok / (totalMs / 1000)) * 10) / 10;

    const nodes = Object.entries(nodeHits)
      .map(([node, count]) => ({
        node,
        count,
        pct: ok ? Math.round((count / ok) * 100) : 0
      }))
      .sort((a, b) => b.count - a.count);

    setProbeSummary({
      total: probeCount,
      ok,
      failed,
      totalMs: Math.round(totalMs),
      avgMs,
      p95Ms,
      rps,
      nodes
    });
    setProbing(false);
  };

  const stats = statsQuery.data;
  const usersData = listQuery.data;
  const syncing = profileQuery.isFetching || statsQuery.isFetching || listQuery.isFetching;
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
        <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 px-5 py-3 text-sm text-rose-300">
          {errorMessage}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Total Users (DB)
          </p>
          {statsQuery.isLoading ? (
            <SkeletonBox className="mt-3 h-8 w-32" />
          ) : (
            <p className="mt-2 text-2xl font-bold text-white">
              {(stats?.totalUsers ?? 0).toLocaleString()}
            </p>
          )}
          <p className="mt-1 text-xs text-slate-500">Clustered Index + Partition Stats</p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Total Coins in Economy
          </p>
          {statsQuery.isLoading ? (
            <SkeletonBox className="mt-3 h-8 w-32" />
          ) : (
            <p className="mt-2 text-2xl font-bold text-amber-400">
              {(stats?.totalCoins ?? 0).toLocaleString()}
            </p>
          )}
          <p className="mt-1 text-xs text-slate-500">
            {(stats?.totalWallets ?? 0).toLocaleString()} active wallets
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Wallet Transactions
          </p>
          {statsQuery.isLoading ? (
            <SkeletonBox className="mt-3 h-8 w-32" />
          ) : (
            <p className="mt-2 text-2xl font-bold text-emerald-400">
              {(stats?.totalTransactions ?? 0).toLocaleString()}
            </p>
          )}
          <p className="mt-1 text-xs text-slate-500">Indexed history ledger</p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            DB Speed &amp; Node
          </p>
          {statsQuery.isLoading ? (
            <SkeletonBox className="mt-3 h-8 w-32" />
          ) : (
            <p className="mt-2 font-mono text-2xl font-bold text-indigo-300">
              {stats?.dbQueryMs ?? "-"} ms
            </p>
          )}
          <p className="mt-1 truncate font-mono text-xs text-slate-400">
            {stats?.node ? `${stats.node.hostname}:${stats.node.port}` : "-"}
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-white">
              Live ALB &amp; Multi-Server Load Simulator
            </h2>
            <p className="text-xs text-slate-400">
              Fire concurrent browser requests across AWS ALB, Nginx, and PM2 nodes to inspect live distribution and latency.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <select
              value={probeCount}
              onChange={(e) => setProbeCount(Number(e.target.value))}
              className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-200"
            >
              <option value={20}>20 Parallel Requests</option>
              <option value={50}>50 Parallel Requests</option>
              <option value={100}>100 Parallel Requests</option>
            </select>
            <button
              type="button"
              onClick={handleRunProbe}
              disabled={probing}
              className="rounded-xl bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-amber-400 disabled:opacity-60"
            >
              {probing ? "Probing ALB..." : "Run Live Probe"}
            </button>
          </div>
        </div>

        {probeSummary && (
          <div className="mt-5 grid gap-4 border-t border-slate-800 pt-5 md:grid-cols-2">
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                <p className="text-slate-400">Success / Failed</p>
                <p className="mt-1 font-mono text-base font-bold text-emerald-400">
                  {probeSummary.ok} / {probeSummary.failed}
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                <p className="text-slate-400">Throughput</p>
                <p className="mt-1 font-mono text-base font-bold text-white">
                  {probeSummary.rps} req/s
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                <p className="text-slate-400">Avg Latency</p>
                <p className="mt-1 font-mono text-base font-bold text-indigo-300">
                  {probeSummary.avgMs} ms
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                <p className="text-slate-400">p95 Latency</p>
                <p className="mt-1 font-mono text-base font-bold text-amber-300">
                  {probeSummary.p95Ms} ms
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Node Hit Distribution ({probeSummary.totalMs} ms total)
              </p>
              {probeSummary.nodes.map((item) => (
                <div key={item.node} className="space-y-1">
                  <div className="flex justify-between font-mono text-xs text-slate-300">
                    <span>{item.node}</span>
                    <span>
                      {item.count} hits ({item.pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-emerald-400 transition-all"
                      style={{ width: `${item.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/90">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 px-6 py-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-base font-semibold text-white">Users Scale Directory</h2>
              {usersData?.dbQueryMs !== undefined && (
                <span className="rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[11px] text-emerald-300">
                  SQL: {usersData.dbQueryMs} ms
                </span>
              )}
              {usersData?.node && (
                <span className="rounded-full border border-slate-700 bg-slate-800 px-2.5 py-0.5 font-mono text-[11px] text-slate-300">
                  {usersData.node.hostname}:{usersData.node.port}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400">
              Keyset cursor pagination + email prefix index seek across 1M+ records. Click any row to inspect wallet history.
            </p>
          </div>

          <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="ID (e.g. 500000) or email prefix (user500)"
              className="w-64 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:border-amber-400 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-xl bg-slate-800 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-slate-700"
            >
              Search
            </button>
            {activeSearch && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="rounded-xl border border-slate-700 px-3 py-2 text-xs text-slate-300 hover:bg-slate-800"
              >
                Clear
              </button>
            )}
          </form>
        </div>

        {listQuery.isLoading ? (
          <TransactionRowsSkeleton rows={6} />
        ) : !usersData?.users?.length ? (
          <div className="px-6 py-12 text-center text-sm text-slate-400">
            No matching users found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-950/70 text-xs uppercase text-slate-400">
                <tr>
                  <th className="px-6 py-3">ID</th>
                  <th className="px-6 py-3">Full Name</th>
                  <th className="px-6 py-3">Email</th>
                  <th className="px-6 py-3">Role</th>
                  <th className="px-6 py-3">Wallet</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Created (UTC)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {usersData.users.map((row) => (
                  <tr
                    key={row.id}
                    onClick={() => setSelectedUserId(row.id)}
                    className={`cursor-pointer transition hover:bg-slate-800/50 ${
                      selectedUserId === row.id ? "bg-amber-500/10" : ""
                    }`}
                  >
                    <td className="px-6 py-3 font-mono text-xs text-slate-400">#{row.id}</td>
                    <td className="px-6 py-3 font-medium text-white">{row.fullName}</td>
                    <td className="px-6 py-3 font-mono text-xs text-slate-300">{row.email}</td>
                    <td className="px-6 py-3">
                      <span className="rounded-full border border-indigo-500/30 bg-indigo-500/15 px-2.5 py-0.5 text-[11px] uppercase text-indigo-300">
                        {row.role}
                      </span>
                    </td>
                    <td className="px-6 py-3 font-semibold text-amber-400">
                      {row.walletBalance.toLocaleString()}
                    </td>
                    <td className="px-6 py-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          row.isActive
                            ? "bg-emerald-500/15 text-emerald-300"
                            : "bg-rose-500/15 text-rose-300"
                        }`}
                      >
                        {row.isActive ? "ACTIVE" : "INACTIVE"}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-xs text-slate-400">
                      {formatUtcDateTime(row.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-800 px-6 py-4 text-xs text-slate-400">
          <div>
            Page <span className="font-mono text-white">{currentPage}</span>
            {currentCursor && (
              <span className="ml-2 font-mono text-slate-500">(cursor &lt; #{currentCursor})</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrevPage}
              disabled={cursorStack.length <= 1 || listQuery.isFetching}
              className="rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-1.5 text-slate-200 transition hover:bg-slate-700 disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              onClick={handleNextPage}
              disabled={!usersData?.hasMore || listQuery.isFetching}
              className="rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-1.5 text-slate-200 transition hover:bg-slate-700 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {selectedUserId && (
        <div className="space-y-4 rounded-2xl border border-amber-500/30 bg-slate-900/95 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-white">
                Inspected User #{selectedUserId}
                {detailQuery.data?.user ? ` — ${detailQuery.data.user.fullName}` : ""}
              </h3>
              {detailQuery.data && (
                <p className="font-mono text-xs text-slate-400">
                  {detailQuery.data.user.email} • Balance:{" "}
                  <span className="text-amber-400">
                    {detailQuery.data.user.walletBalance.toLocaleString()} coins
                  </span>{" "}
                  • SQL: {detailQuery.data.dbQueryMs} ms
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => setSelectedUserId(null)}
              className="rounded-xl border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-800"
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
