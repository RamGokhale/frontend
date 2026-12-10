import { NavLink } from "react-router-dom";
import { SkeletonBox } from "./Skeletons.jsx";

const navLinkClass = ({ isActive }) =>
  `rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
    isActive
      ? "bg-indigo-600 text-white shadow-sm"
      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
  }`;

export default function Navbar({ user, syncing, onRefresh, onSignOut }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-6 py-4 shadow-sm">
      <div className="flex items-center gap-3.5">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-lg font-extrabold text-white shadow-sm">
          C
        </div>
        <div>
          {user ? (
            <>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold text-slate-900">Welcome, {user.fullName}</h1>
                {user.role && (
                  <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold uppercase text-indigo-700 ring-1 ring-indigo-200">
                    {user.role}
                  </span>
                )}
                {syncing && (
                  <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-700 animate-pulse">
                    Syncing...
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500">{user.email}</p>
            </>
          ) : (
            <div className="space-y-1.5">
              <SkeletonBox className="h-4 w-40" />
              <SkeletonBox className="h-3 w-32" />
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <nav className="flex items-center gap-1 rounded-xl bg-slate-100 p-1">
          <NavLink to="/dashboard" className={navLinkClass}>
            My Wallet
          </NavLink>
          <NavLink to="/explorer" className={navLinkClass}>
            Scale &amp; Cloud Monitor
          </NavLink>
        </nav>

        <button
          type="button"
          onClick={onRefresh}
          disabled={syncing}
          className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
        >
          Refresh
        </button>
        <button
          type="button"
          onClick={onSignOut}
          className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
        >
          Sign Out
        </button>
      </div>
    </header>
  );
}
