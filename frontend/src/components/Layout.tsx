import { Activity, Gauge, LayoutDashboard, ListTree, Moon, SlidersHorizontal, Sun } from "lucide-react";
import type { ReactNode } from "react";
import { NavLink } from "react-router-dom";
import { useStatus } from "../api/queries";
import { useTheme } from "../hooks/useTheme";

const APP_NAME = import.meta.env.VITE_APP_NAME || "Predict.fun Developer Studio";

const NAV_ITEMS = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/markets", label: "Markets", icon: ListTree, end: false },
  { to: "/api-explorer", label: "API Explorer", icon: SlidersHorizontal, end: false },
  { to: "/api-status", label: "API Status", icon: Gauge, end: false },
];

function ConnectionPill() {
  const { data, isLoading, isError } = useStatus();
  const ok = !isLoading && !isError && data?.backendHealthy && data?.lastRequest?.error === null;

  let label = "Checking…";
  let dotClass = "bg-slate-400 animate-pulse";
  if (!isLoading) {
    if (isError) {
      label = "Backend unreachable";
      dotClass = "bg-red-500";
    } else if (ok) {
      label = "Connected";
      dotClass = "bg-emerald-500";
    } else {
      label = "Degraded";
      dotClass = "bg-amber-500";
    }
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
      <span className={`h-1.5 w-1.5 rounded-full ${dotClass}`} />
      {label}
    </span>
  );
}

function Header() {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/80 px-4 backdrop-blur sm:px-6 dark:border-slate-800 dark:bg-slate-950/80">
      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
          <Activity className="h-4.5 w-4.5" />
        </div>
        <div className="leading-tight">
          <p className="text-sm font-semibold text-slate-900 dark:text-white">{APP_NAME}</p>
          <p className="hidden text-[11px] text-slate-500 dark:text-slate-400 sm:block">
            Independent developer tool
          </p>
        </div>
        <span className="ml-1 rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-bold tracking-wide text-amber-800 dark:bg-amber-950 dark:text-amber-400">
          TESTNET
        </span>
      </div>
      <div className="flex items-center gap-3">
        <ConnectionPill />
        <button
          onClick={toggleTheme}
          aria-label="Toggle theme"
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800 dark:focus-visible:ring-offset-slate-950"
        >
          {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
      </div>
    </header>
  );
}

function Sidebar() {
  return (
    <nav className="hidden w-56 shrink-0 border-r border-slate-200 bg-white px-3 py-6 sm:block dark:border-slate-800 dark:bg-slate-950">
      <ul className="space-y-1">
        {NAV_ITEMS.map((item) => (
          <li key={item.to}>
            <NavLink
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950 ${
                  isActive
                    ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                    : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-900"
                }`
              }
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function MobileNav() {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 flex border-t border-slate-200 bg-white sm:hidden dark:border-slate-800 dark:bg-slate-950">
      {NAV_ITEMS.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={({ isActive }) =>
            `flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[11px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500 ${
              isActive ? "text-indigo-600 dark:text-indigo-400" : "text-slate-500 dark:text-slate-400"
            }`
          }
        >
          <item.icon className="h-4.5 w-4.5" />
          {item.label}
        </NavLink>
      ))}
    </nav>
  );
}

function Disclaimer() {
  return (
    <div className="border-t border-slate-200 bg-slate-100 px-4 py-2 text-center text-[11px] text-slate-500 sm:px-6 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
      Independent developer tool. Not affiliated with, endorsed by, or maintained by Predict.fun.
    </div>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <div className="flex flex-1">
        <Sidebar />
        <main className="min-w-0 flex-1 px-4 py-6 pb-20 sm:px-6 sm:pb-6">{children}</main>
      </div>
      <Disclaimer />
      <MobileNav />
    </div>
  );
}
