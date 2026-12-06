import { formatUtcDateTime } from "../utils/formatters.js";
import { TransactionRowsSkeleton } from "./Skeletons.jsx";

export default function TransactionTable({ transactions, loading }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/90">
      <div className="border-b border-slate-800 px-6 py-4">
        <h2 className="text-base font-semibold text-white">Wallet Transaction History</h2>
        <p className="text-xs text-slate-400">
          {loading ? "Fetching latest activity..." : `Showing latest ${transactions.length} transactions`}
        </p>
      </div>

      {loading ? (
        <TransactionRowsSkeleton rows={4} />
      ) : transactions.length === 0 ? (
        <div className="px-6 py-10 text-center text-sm text-slate-400">
          No transactions yet. Log in to earn your first +10 daily coins!
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-950/70 text-xs uppercase text-slate-400">
              <tr>
                <th className="px-6 py-3">ID</th>
                <th className="px-6 py-3">Type</th>
                <th className="px-6 py-3">Reason</th>
                <th className="px-6 py-3">Amount</th>
                <th className="px-6 py-3">Balance After</th>
                <th className="px-6 py-3">Timestamp (UTC)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {transactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-slate-800/40">
                  <td className="px-6 py-3.5 font-mono text-xs text-slate-400">#{tx.id}</td>
                  <td className="px-6 py-3.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        tx.type === "CREDIT"
                          ? "bg-emerald-500/15 text-emerald-300"
                          : "bg-rose-500/15 text-rose-300"
                      }`}
                    >
                      {tx.type}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 font-mono text-xs text-slate-200">{tx.reason}</td>
                  <td className="px-6 py-3.5 font-semibold text-emerald-400">+{tx.amount}</td>
                  <td className="px-6 py-3.5 font-mono text-slate-200">{tx.balanceAfter}</td>
                  <td className="px-6 py-3.5 text-xs text-slate-400">
                    {formatUtcDateTime(tx.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
