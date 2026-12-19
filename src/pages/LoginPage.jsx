import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Building2,
  ClipboardCheck,
  Search,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Users,
} from "lucide-react";
import { EMPLOYEES, MANAGER_ACCOUNT } from "@/data/employees";
import { setEmployeeSession, setManagerSession } from "@/lib/session";
import { ThemeToggle } from "@/components/ThemeToggle.jsx";

const SEEDED_IDS = new Set([
  "emp-01",
  "emp-02",
  "emp-03",
  "emp-04",
  "emp-05",
  "emp-07",
]);

export default function LoginPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [selectedEmpId, setSelectedEmpId] = useState(EMPLOYEES[0].id);

  const filteredEmployees = EMPLOYEES.filter(
    (emp) =>
      emp.name.toLowerCase().includes(search.toLowerCase()) ||
      emp.role.toLowerCase().includes(search.toLowerCase()) ||
      emp.department.toLowerCase().includes(search.toLowerCase())
  );

  const handleManagerLogin = () => {
    setManagerSession();
    navigate("/manager");
  };

  const handleEmployeeLogin = (empId) => {
    const targetId = empId ?? selectedEmpId;
    const session = setEmployeeSession(targetId);
    if (session) {
      navigate("/employee");
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] bg-slate-50 [background-size:20px_20px] px-4 py-8 sm:px-6 dark:bg-[radial-gradient(#1e293b_1px,transparent_1px)] dark:bg-slate-950">
      <div className="mx-auto max-w-5xl">
        <div className="mb-4 flex justify-end">
          <ThemeToggle />
        </div>
        {/* Clean Minimal Hero */}
        <div className="mb-10 text-center">
          <div className="mx-auto mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-white px-3.5 py-1 text-xs font-semibold text-indigo-700 shadow-2xs dark:border-indigo-500/30 dark:bg-slate-900 dark:text-indigo-300">
            <Building2 className="h-3.5 w-3.5" />
            Crystal Group · Performance Management
          </div>

          <div className="mx-auto mb-4 flex h-13 w-13 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-500/20 ring-4 ring-white dark:ring-slate-900">
            <Snowflake className="h-6 w-6" />
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            Crystal People{" "}
            <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent dark:from-indigo-400 dark:to-violet-400">
              Lite
            </span>
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600 sm:text-base dark:text-slate-400">
            Monthly performance check-ins for a 20-member operations team.
            Select a role below to continue.
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-[11px] font-semibold">
            <span className="rounded-full bg-white px-3 py-1 text-emerald-700 shadow-2xs ring-1 ring-slate-200 dark:bg-slate-900 dark:text-emerald-400 dark:ring-slate-800">
              Supabase PostgreSQL
            </span>
            <span className="rounded-full bg-white px-3 py-1 text-indigo-700 shadow-2xs ring-1 ring-slate-200 dark:bg-slate-900 dark:text-indigo-400 dark:ring-slate-800">
              Groq GPT-OSS 120B AI
            </span>
            <span className="rounded-full bg-white px-3 py-1 text-violet-700 shadow-2xs ring-1 ring-slate-200 dark:bg-slate-900 dark:text-violet-400 dark:ring-slate-800">
              Recharts Analytics
            </span>
          </div>
        </div>

        {/* Role Cards */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* Manager Card */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-indigo-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-500/50">
            <div>
              <div className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-indigo-200/70 dark:bg-indigo-500/15 dark:text-indigo-300 dark:ring-indigo-500/30">
                <ShieldCheck className="h-3.5 w-3.5" />
                Manager
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Manager Dashboard
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                View all 20 employees in a searchable table, score monthly
                performance (1–5) across Output Quality, Attendance, and
                Teamwork, and use{" "}
                <span className="font-medium text-indigo-700 dark:text-indigo-400">
                  Crystal AI
                </span>{" "}
                for review coaching and team insights.
              </p>

              <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Demo Account
                  </p>
                  <span className="rounded bg-indigo-100 px-2 py-0.5 text-[10px] font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                    1-Click Sign In
                  </span>
                </div>
                <div className="mt-3 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
                    SS
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {MANAGER_ACCOUNT.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {MANAGER_ACCOUNT.role}
                    </p>
                    <p className="text-[11px] text-slate-400 dark:text-slate-500">
                      {MANAGER_ACCOUNT.email}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={handleManagerLogin}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700"
            >
              <ClipboardCheck className="h-4 w-4" />
              Continue as Manager
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* Employee Card */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-violet-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-violet-500/50">
            <div>
              <div className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700 ring-1 ring-violet-200/70 dark:bg-violet-500/15 dark:text-violet-300 dark:ring-violet-500/30">
                <Users className="h-3.5 w-3.5" />
                Employee (20 Accounts)
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Employee Dashboard
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Track your score trends with charts, read monthly manager
                feedback on your timeline, and generate a personal{" "}
                <span className="font-medium text-violet-700 dark:text-violet-400">
                  Crystal AI
                </span>{" "}
                growth summary.
              </p>

              <div className="mt-5">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search 20 employees..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-800 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-slate-900"
                  />
                </div>

                <div className="mt-3 max-h-48 space-y-1.5 overflow-y-auto pr-1">
                  {filteredEmployees.map((emp) => {
                    const isSelected = emp.id === selectedEmpId;
                    const hasHistory = SEEDED_IDS.has(emp.id);
                    return (
                      <button
                        key={emp.id}
                        type="button"
                        onClick={() => setSelectedEmpId(emp.id)}
                        onDoubleClick={() => handleEmployeeLogin(emp.id)}
                        className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-xs transition ${
                          isSelected
                            ? "border-indigo-500 bg-indigo-50/70 text-slate-900 dark:border-indigo-500 dark:bg-indigo-500/15 dark:text-white"
                            : "border-slate-200/80 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-300 dark:hover:bg-slate-800"
                        }`}
                      >
                        <div>
                          <div className="flex items-center gap-1.5">
                            <p className="font-semibold">{emp.name}</p>
                            {hasHistory && (
                              <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-200/70 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30">
                                History
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {emp.role} · {emp.department}
                          </p>
                        </div>
                        <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
                          {emp.hub}
                        </span>
                      </button>
                    );
                  })}
                  {filteredEmployees.length === 0 && (
                    <p className="py-4 text-center text-xs text-slate-400">
                      No matching employee found.
                    </p>
                  )}
                </div>
              </div>
            </div>

            <button
              onClick={() => handleEmployeeLogin()}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
            >
              Continue as Selected Employee
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-8 flex items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <Sparkles className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
          <span>
            Employees badged{" "}
            <span className="font-semibold text-emerald-700 dark:text-emerald-400">History</span> have
            pre-seeded Oct/Nov 2026 reviews. Double-click any row to enter.
          </span>
        </div>
      </div>
    </div>
  );
}
