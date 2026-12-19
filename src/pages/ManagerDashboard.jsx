import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  ClipboardEdit,
  Clock,
  Loader2,
  Search,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { DashboardLayout } from "@/layouts/DashboardLayout.jsx";
import { useTheme } from "@/context/ThemeContext.jsx";
import {
  AVAILABLE_MONTHS,
  EMPLOYEES,
  formatMonthLabel,
} from "@/data/employees";
import { getSession } from "@/lib/session";
import { fetchAllReviews, upsertReview } from "@/lib/supabase";

const SCORE_LABELS = {
  1: "Needs Attention",
  2: "Below Target",
  3: "Meets Target",
  4: "Strong",
  5: "Exceptional",
};

function getInitials(name) {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function getActiveScoreStyle(num) {
  if (num >= 4) return "bg-emerald-600 text-white shadow-xs";
  if (num === 3) return "bg-indigo-600 text-white shadow-xs";
  return "bg-amber-500 text-white shadow-xs";
}

function ScoreSelector({ label, value, onChange }) {
  const labelColor =
    value >= 4
      ? "text-emerald-700"
      : value === 3
        ? "text-indigo-700"
        : "text-amber-700";

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
      <div className="mb-2.5 flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300">
          {label}
        </span>
        <span className={`tabular-nums text-xs font-semibold ${labelColor}`}>
          {value}/5 · {SCORE_LABELS[value]}
        </span>
      </div>
      <div className="grid grid-cols-5 gap-1.5">
        {[1, 2, 3, 4, 5].map((num) => (
          <button
            key={num}
            type="button"
            onClick={() => onChange(num)}
            className={`tabular-nums rounded-lg py-2 text-sm font-bold transition ${
              value === num
                ? getActiveScoreStyle(num)
                : "border border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-500 dark:hover:bg-slate-800"
            }`}
          >
            {num}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function ManagerDashboard() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [session, setSession] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [dataSource, setDataSource] = useState("demo");
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");

  const [selectedMonth, setSelectedMonth] = useState(AVAILABLE_MONTHS[0].value);
  const [filterMode, setFilterMode] = useState("all");
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [selectedEmployee, setSelectedEmployee] = useState(EMPLOYEES[0]);

  const [outputQuality, setOutputQuality] = useState(4);
  const [attendance, setAttendance] = useState(4);
  const [teamwork, setTeamwork] = useState(4);
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState(null);
  const [formError, setFormError] = useState(null);

  const [coachLoading, setCoachLoading] = useState(false);
  const [coachResult, setCoachResult] = useState(null);
  const [coachProvider, setCoachProvider] = useState(null);
  const [coachError, setCoachError] = useState(null);

  const [translateLoading, setTranslateLoading] = useState(null);
  const [translatedPreview, setTranslatedPreview] = useState(null);
  const [translateError, setTranslateError] = useState(null);

  const [pulseLoading, setPulseLoading] = useState(false);
  const [pulseResult, setPulseResult] = useState(null);
  const [pulseProvider, setPulseProvider] = useState(null);
  const [pulseError, setPulseError] = useState(null);

  useEffect(() => {
    const s = getSession();
    if (!s || s.role !== "manager") {
      navigate("/", { replace: true });
      return;
    }
    setSession(s);

    fetchAllReviews()
      .then((res) => {
        setReviews(res.reviews);
        setDataSource(res.source);
      })
      .finally(() => setLoading(false));
  }, [navigate]);

  const departments = useMemo(() => {
    const unique = new Set(EMPLOYEES.map((e) => e.department));
    return ["All", ...Array.from(unique)];
  }, []);

  const monthReviewsByEmp = useMemo(() => {
    const map = new Map();
    for (const r of reviews) {
      if (r.review_month === selectedMonth) {
        map.set(r.employee_id, r);
      }
    }
    return map;
  }, [reviews, selectedMonth]);

  const latestReviewByEmp = useMemo(() => {
    const map = new Map();
    const sorted = [...reviews].sort((a, b) =>
      b.review_month.localeCompare(a.review_month)
    );
    for (const r of sorted) {
      if (!map.has(r.employee_id)) {
        map.set(r.employee_id, r);
      }
    }
    return map;
  }, [reviews]);

  useEffect(() => {
    const existing = monthReviewsByEmp.get(selectedEmployee.id);
    if (existing) {
      setOutputQuality(existing.output_quality);
      setAttendance(existing.attendance);
      setTeamwork(existing.teamwork);
      setComment(existing.comment);
    } else {
      setOutputQuality(4);
      setAttendance(4);
      setTeamwork(4);
      setComment("");
    }
    setCoachResult(null);
    setCoachError(null);
    setTranslatedPreview(null);
    setTranslateError(null);
    setFormError(null);
  }, [selectedEmployee.id, selectedMonth, monthReviewsByEmp]);

  // Clear the save confirmation banner only when switching employee or month
  useEffect(() => {
    setSaveMessage(null);
  }, [selectedEmployee.id, selectedMonth]);

  useEffect(() => {
    setPulseResult(null);
    setPulseError(null);
  }, [selectedMonth]);

  const filteredEmployees = useMemo(() => {
    return EMPLOYEES.filter((emp) => {
      if (departmentFilter !== "All" && emp.department !== departmentFilter) {
        return false;
      }
      const matchesSearch =
        emp.name.toLowerCase().includes(search.toLowerCase()) ||
        emp.id.toLowerCase().includes(search.toLowerCase()) ||
        emp.role.toLowerCase().includes(search.toLowerCase()) ||
        emp.department.toLowerCase().includes(search.toLowerCase());
      if (!matchesSearch) return false;

      const isReviewed = monthReviewsByEmp.has(emp.id);
      if (filterMode === "pending") return !isReviewed;
      if (filterMode === "reviewed") return isReviewed;
      return true;
    });
  }, [search, filterMode, departmentFilter, monthReviewsByEmp]);

  const departmentChartData = useMemo(() => {
    const groups = new Map();
    for (const r of reviews) {
      if (r.review_month !== selectedMonth) continue;
      const cur = groups.get(r.department) || { sum: 0, count: 0 };
      cur.sum += Number(r.average_score);
      cur.count += 1;
      groups.set(r.department, cur);
    }
    return Array.from(groups.entries()).map(([dept, v]) => ({
      department: dept.length > 14 ? dept.slice(0, 12) + "…" : dept,
      Average: Number((v.sum / v.count).toFixed(2)),
    }));
  }, [reviews, selectedMonth]);

  const stats = useMemo(() => {
    const monthList = Array.from(monthReviewsByEmp.values());
    const reviewedCount = monthList.length;
    const pendingCount = EMPLOYEES.length - reviewedCount;
    const completionPct = Math.round((reviewedCount / EMPLOYEES.length) * 100);
    const avgScore =
      reviewedCount > 0
        ? (
            monthList.reduce((sum, r) => sum + Number(r.average_score), 0) /
            reviewedCount
          ).toFixed(2)
        : "—";
    return { reviewedCount, pendingCount, completionPct, avgScore };
  }, [monthReviewsByEmp]);

  const openReviewFor = (emp) => {
    setSelectedEmployee(emp);
    setActiveTab("review");
  };

  const handleSaveReview = async (e) => {
    e.preventDefault();
    setFormError(null);
    setSaveMessage(null);

    if (!comment.trim()) {
      setFormError("Please add a written comment before submitting.");
      return;
    }

    setSaving(true);
    try {
      const res = await upsertReview({
        employee: selectedEmployee,
        review_month: selectedMonth,
        output_quality: outputQuality,
        attendance,
        teamwork,
        comment,
      });

      setReviews((prev) => [
        res.review,
        ...prev.filter(
          (r) =>
            !(
              r.employee_id === res.review.employee_id &&
              r.review_month === res.review.review_month
            )
        ),
      ]);
      setDataSource(res.source);
      setSaveMessage(
        `Saved ${formatMonthLabel(selectedMonth)} check-in for ${selectedEmployee.name}.`
      );
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Failed to save review."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleRunCoach = async () => {
    if (!comment.trim()) {
      setCoachError(
        "Write a quick rough note first so Crystal AI can refine and check alignment."
      );
      return;
    }
    setCoachLoading(true);
    setCoachError(null);
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "coach_review",
          employeeName: selectedEmployee.name,
          employeeRole: selectedEmployee.role,
          outputQuality,
          attendance,
          teamwork,
          draftComment: comment,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "AI Coach request failed");
      setCoachResult(json.data);
      setCoachProvider(json.provider);
    } catch (err) {
      setCoachError(
        err instanceof Error ? err.message : "Unable to reach AI Coach."
      );
    } finally {
      setCoachLoading(false);
    }
  };

  const handleTranslateDraft = async (targetLanguage) => {
    if (!comment.trim()) {
      setTranslateError("Write feedback first to translate it.");
      return;
    }
    setTranslateLoading(targetLanguage);
    setTranslateError(null);
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "translate_feedback",
          text: comment,
          targetLanguage,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Translation failed.");
      const translatedText = json.data?.translatedText;
      if (!translatedText) throw new Error("Empty translation returned.");
      setTranslatedPreview({
        language: targetLanguage,
        text: translatedText,
        provider: json.provider,
      });
    } catch (err) {
      setTranslateError(
        err instanceof Error ? err.message : "Translation failed."
      );
    } finally {
      setTranslateLoading(null);
    }
  };

  const handleRunTeamPulse = async () => {
    const monthList = Array.from(monthReviewsByEmp.values());
    if (monthList.length === 0) {
      setPulseError(
        `No reviews submitted yet for ${formatMonthLabel(selectedMonth)}. Submit at least one review first.`
      );
      return;
    }
    setPulseLoading(true);
    setPulseError(null);
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "team_pulse",
          monthLabel: formatMonthLabel(selectedMonth),
          totalTeamSize: EMPLOYEES.length,
          reviews: monthList.map((r) => ({
            employee_name: r.employee_name,
            department: r.department,
            output_quality: r.output_quality,
            attendance: r.attendance,
            teamwork: r.teamwork,
            comment: r.comment,
          })),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "AI Team Pulse failed");
      setPulseResult(json.data);
      setPulseProvider(json.provider);
    } catch (err) {
      setPulseError(
        err instanceof Error ? err.message : "Unable to generate Team Pulse."
      );
    } finally {
      setPulseLoading(false);
    }
  };

  if (loading || !session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
        <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
      </div>
    );
  }

  const existingSelectedReview = monthReviewsByEmp.get(selectedEmployee.id);
  const liveAverage = ((outputQuality + attendance + teamwork) / 3).toFixed(2);

  return (
    <DashboardLayout
      session={session}
      dataSource={dataSource}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {/* Page Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {activeTab === "overview" && "Team Overview"}
            {activeTab === "review" && "Submit Performance Review"}
            {activeTab === "pulse" && "Crystal AI — Team Pulse"}
          </h1>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            Managing {EMPLOYEES.length} employees for{" "}
            {formatMonthLabel(selectedMonth)}
          </p>
        </div>

        <div className="relative flex items-center">
          <Calendar className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400" />
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-4 text-sm font-semibold text-slate-800 shadow-2xs outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            {AVAILABLE_MONTHS.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 4 Stat Cards */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Total Employees
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
              <Users className="h-4 w-4" />
            </span>
          </div>
          <p className="tabular-nums mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            {EMPLOYEES.length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Reviews Completed
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <p className="tabular-nums text-2xl font-bold text-slate-900 dark:text-white">
              {stats.reviewedCount}
              <span className="ml-1 text-xs font-medium text-slate-400">
                / {EMPLOYEES.length}
              </span>
            </p>
            <span className="tabular-nums text-xs font-bold text-emerald-700 dark:text-emerald-400">
              {stats.completionPct}%
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${stats.completionPct}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Reviews Pending
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400">
              <Clock className="h-4 w-4" />
            </span>
          </div>
          <p className="tabular-nums mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            {stats.pendingCount}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Average Team Score
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400">
              <TrendingUp className="h-4 w-4" />
            </span>
          </div>
          <p className="tabular-nums mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            {stats.avgScore}{" "}
            <span className="text-sm font-normal text-slate-400">/ 5.0</span>
          </p>
        </div>
      </div>

      {/* TAB 1: Employee Table */}
      {activeTab === "overview" && (
        <div className="space-y-5">
          {departmentChartData.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                  <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                    Department Average — {formatMonthLabel(selectedMonth)}
                  </h2>
                </div>
                <span className="text-xs text-slate-400">Scale: 1 – 5</span>
              </div>
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={departmentChartData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke={isDark ? "#1e293b" : "#e2e8f0"}
                      vertical={false}
                    />
                    <XAxis
                      dataKey="department"
                      tick={{ fontSize: 12, fill: isDark ? "#94a3b8" : "#64748b" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[0, 5]}
                      ticks={[0, 1, 2, 3, 4, 5]}
                      tick={{ fontSize: 11, fill: isDark ? "#94a3b8" : "#64748b" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      cursor={{ fill: isDark ? "#1e293b" : "#f1f5f9" }}
                      contentStyle={{
                        backgroundColor: isDark ? "#0f172a" : "#ffffff",
                        borderColor: isDark ? "#334155" : "#e2e8f0",
                        color: isDark ? "#f1f5f9" : "#0f172a",
                        borderRadius: "10px",
                      }}
                    />
                    <Bar
                      dataKey="Average"
                      fill="#6366f1"
                      radius={[8, 8, 0, 0]}
                      maxBarSize={56}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
            <div className="relative flex-1 sm:max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, ID, role..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:bg-slate-900"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
              >
                {departments.map((d) => (
                  <option key={d} value={d}>
                    {d === "All" ? "All Departments" : d}
                  </option>
                ))}
              </select>

              <div className="flex gap-1 rounded-lg bg-slate-100 p-1 text-xs dark:bg-slate-800">
                {["all", "pending", "reviewed"].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setFilterMode(tab)}
                    className={`rounded-md px-2.5 py-1 font-semibold capitalize transition ${
                      filterMode === tab
                        ? "bg-white text-slate-900 shadow-2xs dark:bg-slate-950 dark:text-white"
                        : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3">Employee</th>
                  <th className="px-4 py-3">Role &amp; Department</th>
                  <th className="px-4 py-3">This Month</th>
                  <th className="px-4 py-3">Latest Review</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredEmployees.map((emp) => {
                  const monthRev = monthReviewsByEmp.get(emp.id);
                  const latestRev = latestReviewByEmp.get(emp.id);
                  return (
                    <tr
                      key={emp.id}
                      className="transition hover:bg-slate-50/80 dark:hover:bg-slate-800/50"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-bold text-indigo-700 ring-1 ring-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-300 dark:ring-indigo-500/30">
                            {getInitials(emp.name)}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900 dark:text-slate-100">
                              {emp.name}
                            </p>
                            <p className="font-mono text-[11px] text-slate-400">
                              {emp.id}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-xs font-medium text-slate-800 dark:text-slate-200">
                          {emp.role}
                        </p>
                        <span className="mt-1 inline-flex whitespace-nowrap rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          {emp.department}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        {monthRev ? (
                          <span className="tabular-nums inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {Number(monthRev.average_score).toFixed(2)}
                          </span>
                        ) : (
                          <span className="inline-flex rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700 ring-1 ring-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30">
                            Pending
                          </span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-500 dark:text-slate-400">
                        {latestRev ? (
                          <span className="tabular-nums">
                            {formatMonthLabel(latestRev.review_month)} ·{" "}
                            <strong className="text-slate-800 dark:text-slate-200">
                              {Number(latestRev.average_score).toFixed(2)}
                            </strong>
                          </span>
                        ) : (
                          "No reviews yet"
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <button
                          onClick={() => openReviewFor(emp)}
                          className="whitespace-nowrap rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-300 dark:hover:bg-indigo-500/25"
                        >
                          {monthRev ? "Edit Review" : "Submit Review"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {filteredEmployees.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-10 text-center text-sm text-slate-400"
                    >
                      No employees match your filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          </div>
        </div>
      )}

      {/* TAB 2: Submit Review */}
      {activeTab === "review" && (
        <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-sm font-bold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                {getInitials(selectedEmployee.name)}
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {selectedEmployee.name}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {selectedEmployee.role} · {selectedEmployee.department}
                </p>
              </div>
            </div>

            <select
              value={selectedEmployee.id}
              onChange={(e) => {
                const found = EMPLOYEES.find((emp) => emp.id === e.target.value);
                if (found) setSelectedEmployee(found);
              }}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
            >
              {EMPLOYEES.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.name} ({emp.id})
                </option>
              ))}
            </select>
          </div>

          <form onSubmit={handleSaveReview} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <ScoreSelector
                label="Output Quality"
                value={outputQuality}
                onChange={setOutputQuality}
              />
              <ScoreSelector
                label="Attendance"
                value={attendance}
                onChange={setAttendance}
              />
              <ScoreSelector
                label="Teamwork"
                value={teamwork}
                onChange={setTeamwork}
              />
            </div>

            <div>
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                <label className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  Manager Feedback
                </label>
                <div className="flex flex-wrap items-center gap-1.5">
                  {[
                    { key: "English", label: "English" },
                    { key: "Hindi", label: "हिन्दी" },
                    { key: "Bengali", label: "বাংলা" },
                  ].map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => handleTranslateDraft(opt.key)}
                      disabled={Boolean(translateLoading)}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-700 ring-1 ring-slate-200 transition hover:bg-indigo-50 hover:text-indigo-700 disabled:opacity-60 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700 dark:hover:bg-slate-700"
                    >
                      {translateLoading === opt.key && (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      )}
                      {opt.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={handleRunCoach}
                    disabled={coachLoading}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700 ring-1 ring-violet-200 transition hover:bg-violet-100 disabled:opacity-60 dark:bg-violet-500/15 dark:text-violet-300 dark:ring-violet-500/30 dark:hover:bg-violet-500/25"
                  >
                    {coachLoading ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5" />
                    )}
                    Crystal AI Review Coach
                  </button>
                </div>
              </div>
              <textarea
                rows={4}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Write observations on output quality, attendance, and teamwork..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm leading-relaxed text-slate-800 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-slate-900"
              />
            </div>

            {translateError && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
                {translateError}
              </div>
            )}
            {translatedPreview && (
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-4 dark:border-indigo-500/30 dark:bg-indigo-500/10">
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-xs font-bold text-indigo-800 dark:text-indigo-300">
                    {translatedPreview.language} Translation Preview ({translatedPreview.provider})
                  </span>
                  <button
                    type="button"
                    onClick={() => setTranslatedPreview(null)}
                    className="text-[11px] font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
                  >
                    Dismiss
                  </button>
                </div>
                <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                  {translatedPreview.text}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setComment(translatedPreview.text);
                    setTranslatedPreview(null);
                  }}
                  className="mt-2.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-700"
                >
                  Use Translation
                </button>
              </div>
            )}

            {coachError && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                {coachError}
              </div>
            )}
            {coachResult && (
              <div
                className={`rounded-xl border p-4 ${
                  coachResult.alignmentStatus === "warning"
                    ? "border-amber-200 bg-amber-50/70"
                    : "border-violet-200 bg-violet-50/60"
                }`}
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900">
                    <Sparkles className="h-3.5 w-3.5 text-violet-600" />
                    Crystal AI Suggestion ({coachProvider})
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      coachResult.alignmentStatus === "warning"
                        ? "bg-amber-100 text-amber-800"
                        : "bg-emerald-100 text-emerald-800"
                    }`}
                  >
                    {coachResult.alignmentStatus === "warning"
                      ? "Score–Comment Mismatch"
                      : "Aligned"}
                  </span>
                </div>
                <p className="text-xs text-slate-700">
                  {coachResult.alignmentNote}
                </p>
                <div className="mt-3 rounded-lg bg-white p-3 ring-1 ring-slate-200">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Suggested Refined Comment
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-800">
                    {coachResult.refinedComment}
                  </p>
                  <button
                    type="button"
                    onClick={() => setComment(coachResult.refinedComment)}
                    className="mt-2.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-700"
                  >
                    Use Suggestion
                  </button>
                </div>
              </div>
            )}

            {formError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
                {formError}
              </div>
            )}
            {saveMessage && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-800">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                {saveMessage}
              </div>
            )}

            <div className="flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500 dark:text-slate-400">Average Score:</span>
                <span className="tabular-nums rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                  {liveAverage} / 5.0
                </span>
              </div>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:opacity-60"
              >
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                <ClipboardEdit className="h-4 w-4" />
                {existingSelectedReview ? "Update Review" : "Submit Review"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 3: AI Team Pulse */}
      {activeTab === "pulse" && (
        <div className="mx-auto max-w-3xl space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Crystal AI — Team Pulse
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Analyze all {stats.reviewedCount} submitted reviews for{" "}
                  {formatMonthLabel(selectedMonth)}.
                </p>
              </div>
              <button
                onClick={handleRunTeamPulse}
                disabled={pulseLoading}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:opacity-60"
              >
                {pulseLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                Generate Insights
              </button>
            </div>
          </div>

          {pulseError && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              {pulseError}
            </div>
          )}

          {pulseResult && (
            <div className="rounded-2xl border border-indigo-200 bg-white p-6 shadow-2xs">
              <div className="mb-3 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-indigo-700">
                  <Sparkles className="h-4 w-4" />
                  AI Summary (Suggestion)
                </span>
                {pulseProvider && (
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                    {pulseProvider}
                  </span>
                )}
              </div>
              <p className="text-sm font-medium text-slate-900">
                {pulseResult.headline}
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/50 p-4">
                  <p className="text-xs font-bold text-emerald-800">
                    Top Strength
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-700">
                    {pulseResult.topStrength}
                  </p>
                </div>
                <div className="rounded-xl border border-amber-200/70 bg-amber-50/50 p-4">
                  <p className="text-xs font-bold text-amber-800">
                    Attention Area
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-700">
                    {pulseResult.attentionArea}
                  </p>
                </div>
              </div>
              <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-bold text-slate-800">
                  Recommended Next Actions
                </p>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-600">
                  {pulseResult.nextActions?.map((act, i) => (
                    <li key={i}>{act}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
