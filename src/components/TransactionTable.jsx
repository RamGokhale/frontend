import { formatUtcDateTime } from "../utils/formatters.js";
import { TransactionRowsSkeleton } from "./Skeletons.jsx";

export default function TransactionTable({ transactions, loading }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 px-6 py-4">
        <h2 className="text-base font-bold text-slate-900">Wallet Transaction History</h2>
        <p className="text-xs text-slate-500">
          {loading ? "Fetching latest activity..." : `Showing latest ${transactions.length} transactions`}
        </p>
      </div>

      {loading ? (
        <TransactionRowsSkeleton rows={4} />
      ) : transactions.length === 0 ? (
        <div className="px-6 py-10 text-center text-sm text-slate-500">
          No transactions yet. Log in to earn your first +10 daily coins!
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-6 py-3 font-semibold">ID</th>
                <th className="px-6 py-3 font-semibold">Type</th>
                <th className="px-6 py-3 font-semibold">Reason</th>
                <th className="px-6 py-3 font-semibold">Amount</th>
                <th className="px-6 py-3 font-semibold">Balance After</th>
                <th className="px-6 py-3 font-semibold">Timestamp (UTC)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {transactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-slate-50">
                  <td className="px-6 py-3.5 font-mono text-xs text-slate-500">#{tx.id}</td>
                  <td className="px-6 py-3.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        tx.type === "CREDIT"
                          ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                          : "bg-rose-50 text-rose-700 ring-1 ring-rose-200"
                      }`}
                    >
                      {tx.type}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 font-mono text-xs text-slate-700">{tx.reason}</td>
                  <td className="px-6 py-3.5 font-mono font-semibold text-emerald-600">
                    +{tx.amount}
                  </td>
                  <td className="px-6 py-3.5 font-mono text-slate-800">{tx.balanceAfter}</td>
                  <td className="px-6 py-3.5 text-xs text-slate-500">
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
