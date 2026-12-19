import { Link, useNavigate } from "react-router-dom";
import {
  Database,
  LayoutDashboard,
  LogOut,
  Snowflake,
  Sparkles,
  TrendingUp,
  Users,
  X,
} from "lucide-react";
import { clearSession } from "@/lib/session";
import { ThemeToggle } from "@/components/ThemeToggle.jsx";

function getInitials(name) {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function Sidebar({
  session,
  dataSource,
  activeTab,
  onTabChange,
  mobileOpen,
  onCloseMobile,
}) {
  const navigate = useNavigate();

  const handleLogout = () => {
    clearSession();
    navigate("/");
  };

  const isManager = session?.role === "manager";
  const displayName = isManager ? session.name : session?.employee?.name || "";
  const displayRole = isManager
    ? "Operations Manager"
    : session?.employee?.role || "Employee";

  const navItems = isManager
    ? [
        { id: "overview", label: "Team Overview", icon: LayoutDashboard },
        { id: "review", label: "Submit Review", icon: Users },
        { id: "pulse", label: "AI Team Pulse", icon: Sparkles },
      ]
    : [
        { id: "overview", label: "Overview & Trends", icon: TrendingUp },
        { id: "timeline", label: "Review Timeline", icon: LayoutDashboard },
      ];

  const handleSelect = (id) => {
    if (onTabChange) onTabChange(id);
    if (onCloseMobile) onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col border-r border-slate-200 bg-white text-slate-700 transition-colors dark:border-slate-800/80 dark:bg-slate-950 dark:text-slate-200">
      {/* Brand */}
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800/80">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-sm">
            <Snowflake className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-bold tracking-tight text-slate-900 dark:text-white">
                Crystal People
              </span>
              <span className="rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-indigo-700 ring-1 ring-indigo-200/80 dark:bg-indigo-500/20 dark:text-indigo-300 dark:ring-indigo-400/30">
                Lite
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Performance Hub
            </p>
          </div>
        </Link>
        <button
          onClick={onCloseMobile}
          className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 space-y-1 px-3 py-5">
        <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
          Workspace
        </p>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleSelect(item.id)}
              className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition ${
                isActive
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-slate-100"
              }`}
            >
              <Icon
                className={`h-4 w-4 ${
                  isActive
                    ? "text-white"
                    : "text-slate-400 dark:text-slate-500"
                }`}
              />
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Bottom Status & User */}
      <div className="space-y-3 border-t border-slate-100 p-4 dark:border-slate-800/80">
        <div
          className={`inline-flex w-full items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold ring-1 ${
            dataSource === "supabase"
              ? "bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30"
              : "bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/30"
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              dataSource === "supabase"
                ? "bg-emerald-500 dark:bg-emerald-400 dark:shadow-[0_0_6px_rgba(52,211,153,0.8)]"
                : "bg-amber-500 dark:bg-amber-400"
            }`}
          />
          <Database className="h-3.5 w-3.5" />
          <span>
            {dataSource === "supabase" ? "Supabase Live" : "Local Demo Store"}
          </span>
        </div>

        <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-2.5 dark:border-slate-800 dark:bg-slate-900/90">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-xs font-bold text-white">
            {getInitials(displayName)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
              {displayName}
            </p>
            <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
              {displayRole}
            </p>
          </div>
        </div>

        <ThemeToggle variant="sidebar" />

        <button
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          <LogOut className="h-3.5 w-3.5" />
          Switch User / Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-64 shrink-0 lg:block lg:sticky lg:top-0 lg:h-screen">
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <div className="relative z-50 h-full w-64 shadow-2xl">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
