import { NavLink } from "react-router-dom";
import { SkeletonBox } from "./Skeletons.jsx";

const navLinkClass = ({ isActive }) =>
  `rounded-xl px-3.5 py-2 text-xs font-medium transition ${
    isActive
      ? "border border-amber-500/40 bg-amber-500/15 text-amber-300"
      : "border border-slate-800 bg-slate-900/60 text-slate-300 hover:bg-slate-800"
  }`;

export default function Navbar({ user, syncing, onRefresh, onSignOut }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/90 px-6 py-4 backdrop-blur">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/15 text-lg font-bold text-amber-400">
          C
        </div>
        <div>
          {user ? (
            <>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold text-white">Welcome, {user.fullName}</h1>
                {user.role && (
                  <span className="rounded-full border border-indigo-500/30 bg-indigo-500/15 px-2.5 py-0.5 text-[11px] font-medium uppercase text-indigo-300">
                    {user.role}
                  </span>
                )}
                {syncing && (
                  <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] text-slate-300 animate-pulse">
                    Syncing...
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400">{user.email}</p>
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
        <nav className="flex items-center gap-2">
          <NavLink to="/dashboard" className={navLinkClass}>
            My Wallet
          </NavLink>
          <NavLink to="/explorer" className={navLinkClass}>
            1M Explorer &amp; Load
          </NavLink>
        </nav>

        <button
          type="button"
          onClick={onRefresh}
          disabled={syncing}
          className="rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:bg-slate-700 disabled:opacity-60"
        >
          Refresh Data
        </button>
        <button
          type="button"
          onClick={onSignOut}
          className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2 text-xs font-medium text-rose-300 transition hover:bg-rose-500/20"
        >
          Clear Session
        </button>
      </div>
    </header>
  );
}
