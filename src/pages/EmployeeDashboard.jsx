import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Award,
  Calendar,
  Loader2,
  MessageSquareText,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { DashboardLayout } from "@/layouts/DashboardLayout.jsx";
import { useTheme } from "@/context/ThemeContext.jsx";
import { formatMonthLabel } from "@/data/employees";
import { getSession } from "@/lib/session";
import { fetchEmployeeReviews } from "@/lib/supabase";

function getInitials(name) {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function ScoreBadge({ label, score }) {
  const color =
    score >= 4
      ? "bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30"
      : score === 3
        ? "bg-indigo-50 text-indigo-700 ring-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:ring-indigo-500/30"
        : "bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30";

  return (
    <div
      className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-semibold ring-1 ${color}`}
    >
      <span>{label}</span>
      <span className="tabular-nums text-sm font-bold">{score}/5</span>
    </div>
  );
}

function DomainCard({ label, value, colorClass }) {
  const pct = (Number(value) / 5) * 100;
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</span>
        <span className="tabular-nums text-xs font-semibold text-slate-400">
          out of 5
        </span>
      </div>
      <p className="tabular-nums mt-2 text-2xl font-bold text-slate-900 dark:text-white">
        {value}
      </p>
      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
        <div
          className={`h-full rounded-full ${colorClass}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export default function EmployeeDashboard() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [session, setSession] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [dataSource, setDataSource] = useState("demo");
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");

  const [aiLoading, setAiLoading] = useState(false);
  const [aiResultsByLang, setAiResultsByLang] = useState({});
  const [aiLang, setAiLang] = useState("English");
  const [aiProvider, setAiProvider] = useState(null);
  const [aiError, setAiError] = useState(null);

  const aiResult = aiResultsByLang[aiLang] || null;

  // Per-review feedback translations: { [revId]: { Hindi?, Bengali?, activeLang?, loading?, error? } }
  const [translations, setTranslations] = useState({});

  useEffect(() => {
    const s = getSession();
    if (!s || s.role !== "employee") {
      navigate("/", { replace: true });
      return;
    }
    setSession(s);

    fetchEmployeeReviews(s.employee.id)
      .then((res) => {
        setReviews(res.reviews);
        setDataSource(res.source);
      })
      .finally(() => setLoading(false));
  }, [navigate]);

  const averages = useMemo(() => {
    if (reviews.length === 0) return null;
    const n = reviews.length;
    const sum = reviews.reduce(
      (acc, r) => ({
        out: acc.out + r.output_quality,
        att: acc.att + r.attendance,
        team: acc.team + r.teamwork,
        avg: acc.avg + Number(r.average_score),
      }),
      { out: 0, att: 0, team: 0, avg: 0 }
    );
    return {
      output: (sum.out / n).toFixed(1),
      attendance: (sum.att / n).toFixed(1),
      teamwork: (sum.team / n).toFixed(1),
      overall: (sum.avg / n).toFixed(2),
    };
  }, [reviews]);

  const chartData = useMemo(() => {
    return [...reviews]
      .sort((a, b) => a.review_month.localeCompare(b.review_month))
      .map((r) => ({
        month: formatMonthLabel(r.review_month).split(" ")[0],
        Average: Number(Number(r.average_score).toFixed(2)),
        Output: r.output_quality,
        Attendance: r.attendance,
        Teamwork: r.teamwork,
      }));
  }, [reviews]);

  const latestReview = reviews[0] ?? null;
  const previousReview = reviews[1] ?? null;

  const handleSummarizeGrowth = async (targetLanguage = aiLang) => {
    if (!session || session.role !== "employee" || reviews.length === 0) return;
    if (aiResultsByLang[targetLanguage]) {
      setAiLang(targetLanguage);
      setAiError(null);
      return;
    }

    setAiLoading(true);
    setAiError(null);
    setAiLang(targetLanguage);
    try {
      const chronological = [...reviews].sort((a, b) =>
        a.review_month.localeCompare(b.review_month)
      );
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "employee_trajectory",
          employeeName: session.employee.name,
          employeeRole: session.employee.role,
          targetLanguage,
          reviews: chronological.map((r) => ({
            review_month: r.review_month,
            output_quality: r.output_quality,
            attendance: r.attendance,
            teamwork: r.teamwork,
            comment: r.comment,
          })),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Failed to generate growth summary.");
      }
      setAiResultsByLang((prev) => ({ ...prev, [targetLanguage]: json.data }));
      setAiProvider(json.provider);
    } catch (err) {
      setAiError(
        err instanceof Error ? err.message : "Unable to reach AI service."
      );
    } finally {
      setAiLoading(false);
    }
  };

  const handleTranslate = async (rev, targetLanguage) => {
    if (targetLanguage === "English") {
      setTranslations((prev) => ({
        ...prev,
        [rev.id]: { ...prev[rev.id], activeLang: "English", error: null },
      }));
      return;
    }

    const cached = translations[rev.id]?.[targetLanguage];
    if (cached) {
      setTranslations((prev) => ({
        ...prev,
        [rev.id]: { ...prev[rev.id], activeLang: targetLanguage, error: null },
      }));
      return;
    }

    setTranslations((prev) => ({
      ...prev,
      [rev.id]: { ...prev[rev.id], loading: targetLanguage, error: null },
    }));

    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "translate_feedback",
          text: rev.comment,
          targetLanguage,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Translation failed.");
      }
      const translatedText = json.data?.translatedText;
      if (!translatedText) {
        throw new Error("Empty translation returned.");
      }
      setTranslations((prev) => ({
        ...prev,
        [rev.id]: {
          ...prev[rev.id],
          [targetLanguage]: translatedText,
          activeLang: targetLanguage,
          loading: null,
          error: null,
        },
      }));
    } catch (err) {
      setTranslations((prev) => ({
        ...prev,
        [rev.id]: {
          ...prev[rev.id],
          loading: null,
          error: err instanceof Error ? err.message : "Translation failed.",
        },
      }));
    }
  };

  if (loading || !session || session.role !== "employee") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
        <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <DashboardLayout
      session={session}
      dataSource={dataSource}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {/* Employee Header Card */}
      <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-base font-bold text-white shadow-xs">
              {getInitials(session.employee.name)}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold text-slate-900 sm:text-2xl dark:text-white">
                  {session.employee.name}
                </h1>
                <span className="rounded bg-indigo-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                  {session.employee.id}
                </span>
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {session.employee.role} · {session.employee.department} ·{" "}
                {session.employee.hub}
              </p>
            </div>
          </div>

          {reviews.length > 0 && (
            <button
              onClick={() => handleSummarizeGrowth(aiLang)}
              disabled={aiLoading}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:opacity-60"
            >
              {aiLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              Crystal AI Insights
            </button>
          )}
        </div>

        {/* Summary Metrics */}
        <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-100 pt-5 sm:grid-cols-4 dark:border-slate-800">
          <div className="rounded-xl bg-indigo-50/70 p-3.5 ring-1 ring-indigo-100 dark:bg-indigo-500/10 dark:ring-indigo-500/20">
            <p className="text-xs font-medium text-indigo-700 dark:text-indigo-300">Latest Score</p>
            <p className="tabular-nums mt-0.5 text-2xl font-bold text-slate-900 dark:text-white">
              {latestReview
                ? Number(latestReview.average_score).toFixed(2)
                : "—"}
              <span className="text-xs font-normal text-slate-400"> / 5</span>
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3.5 dark:bg-slate-950/60">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Previous Month</p>
            <p className="tabular-nums mt-0.5 text-2xl font-bold text-slate-900 dark:text-white">
              {previousReview
                ? Number(previousReview.average_score).toFixed(2)
                : "—"}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3.5 dark:bg-slate-950/60">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Overall Avg</p>
            <p className="tabular-nums mt-0.5 text-2xl font-bold text-slate-900 dark:text-white">
              {averages ? averages.overall : "—"}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3.5 dark:bg-slate-950/60">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Reviews</p>
            <p className="tabular-nums mt-0.5 text-2xl font-bold text-slate-900 dark:text-white">
              {reviews.length}
            </p>
          </div>
        </div>
      </div>

      {/* Crystal AI Result */}
      {aiError && (
        <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          {aiError}
        </div>
      )}
      {aiResult && (
        <div className="mb-6 rounded-2xl border border-indigo-200 bg-white p-5 shadow-2xs dark:border-indigo-500/30 dark:bg-slate-900">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Crystal AI — Personal Growth Summary (Suggestion)
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { key: "English", label: "English" },
                { key: "Hindi", label: "हिन्दी" },
                { key: "Bengali", label: "বাংলা" },
              ].map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  disabled={aiLoading}
                  onClick={() => handleSummarizeGrowth(opt.key)}
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold transition ${
                    aiLang === opt.key
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-indigo-50 hover:text-indigo-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                  } disabled:opacity-60`}
                >
                  {aiLoading && aiLang === opt.key && (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  )}
                  {opt.label}
                </button>
              ))}
              {aiProvider && (
                <span className="ml-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                  {aiProvider}
                </span>
              )}
            </div>
          </div>
          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            {aiResult.trajectorySummary}
          </p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/50 p-3.5 dark:border-emerald-500/30 dark:bg-emerald-500/10">
              <p className="text-xs font-bold text-emerald-800 dark:text-emerald-300">
                Consistent Strength
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                {aiResult.biggestStrength}
              </p>
            </div>
            <div className="rounded-xl border border-indigo-200/70 bg-indigo-50/50 p-3.5 dark:border-indigo-500/30 dark:bg-indigo-500/10">
              <p className="text-xs font-bold text-indigo-800 dark:text-indigo-300">
                Next Month Goal
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                {aiResult.nextMonthGoal}
              </p>
            </div>
          </div>
        </div>
      )}

      {reviews.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Award className="mx-auto h-9 w-9 text-slate-300" />
          <p className="mt-3 text-sm font-semibold text-slate-700">
            No monthly check-ins recorded yet
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Switch to the Manager role to submit a monthly review for{" "}
            {session.employee.name}.
          </p>
        </div>
      ) : (
        <>
          {/* 3 Domain Score Cards + Chart */}
          {activeTab === "overview" && (
            <div className="mb-6 space-y-6">
              {averages && (
                <div className="grid gap-4 sm:grid-cols-3">
                  <DomainCard
                    label="Output Quality"
                    value={averages.output}
                    colorClass="bg-indigo-600"
                  />
                  <DomainCard
                    label="Attendance"
                    value={averages.attendance}
                    colorClass="bg-emerald-600"
                  />
                  <DomainCard
                    label="Teamwork"
                    value={averages.teamwork}
                    colorClass="bg-violet-600"
                  />
                </div>
              )}

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
                <div className="mb-4 flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                  <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                    Performance Trend Over Time
                  </h2>
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke={isDark ? "#1e293b" : "#e2e8f0"} />
                      <XAxis
                        dataKey="month"
                        tick={{ fontSize: 12, fill: isDark ? "#94a3b8" : "#64748b" }}
                      />
                      <YAxis
                        domain={[1, 5]}
                        ticks={[1, 2, 3, 4, 5]}
                        tick={{ fontSize: 12, fill: isDark ? "#94a3b8" : "#64748b" }}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: isDark ? "#0f172a" : "#ffffff",
                          borderColor: isDark ? "#334155" : "#e2e8f0",
                          color: isDark ? "#f1f5f9" : "#0f172a",
                          borderRadius: "10px",
                        }}
                      />
                      <Legend wrapperStyle={{ fontSize: 12 }} />
                      <Line
                        type="monotone"
                        dataKey="Average"
                        stroke="#6366f1"
                        strokeWidth={3}
                        dot={{ r: 4 }}
                      />
                      <Line
                        type="monotone"
                        dataKey="Output"
                        stroke="#818cf8"
                        strokeDasharray="4 4"
                      />
                      <Line
                        type="monotone"
                        dataKey="Attendance"
                        stroke="#10b981"
                        strokeDasharray="4 4"
                      />
                      <Line
                        type="monotone"
                        dataKey="Teamwork"
                        stroke="#a78bfa"
                        strokeDasharray="4 4"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          {/* Review Timeline */}
          <div>
            <div className="mb-4 flex items-center gap-2">
              <Calendar className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Monthly Review Timeline
              </h2>
            </div>

            <div className="relative space-y-5 border-l-2 border-indigo-200 pl-6 dark:border-indigo-500/40">
              {reviews.map((rev) => (
                <div key={rev.id} className="relative">
                  <span className="absolute -left-[33px] top-5 flex h-4 w-4 items-center justify-center rounded-full bg-indigo-600 ring-4 ring-slate-50 dark:ring-slate-950" />
                  <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-base font-bold text-slate-900 dark:text-white">
                          {formatMonthLabel(rev.review_month)}
                        </h3>
                        <p className="text-xs text-slate-400">
                          Reviewed on{" "}
                          {new Date(rev.created_at).toLocaleDateString(
                            "en-IN",
                            {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            }
                          )}
                        </p>
                      </div>
                      <span className="tabular-nums rounded-full bg-indigo-600 px-3 py-1 text-xs font-bold text-white">
                        Avg {Number(rev.average_score).toFixed(2)} / 5
                      </span>
                    </div>

                    <div className="mb-4 grid gap-2.5 sm:grid-cols-3">
                      <ScoreBadge
                        label="Output Quality"
                        score={rev.output_quality}
                      />
                      <ScoreBadge label="Attendance" score={rev.attendance} />
                      <ScoreBadge label="Teamwork" score={rev.teamwork} />
                    </div>

                    <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
                      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                          <MessageSquareText className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                          <span>Manager Feedback</span>
                        </div>
                        <div className="flex items-center gap-1 text-[11px]">
                          {[
                            { key: "English", label: "Original" },
                            { key: "Hindi", label: "हिन्दी" },
                            { key: "Bengali", label: "বাংলা" },
                          ].map((opt) => {
                            const tState = translations[rev.id] || {};
                            const activeLang = tState.activeLang || "English";
                            const isActive = activeLang === opt.key;
                            const isBusy = tState.loading === opt.key;
                            return (
                              <button
                                key={opt.key}
                                type="button"
                                disabled={Boolean(tState.loading)}
                                onClick={() => handleTranslate(rev, opt.key)}
                                className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-semibold transition ${
                                  isActive
                                    ? "bg-indigo-600 text-white"
                                    : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-indigo-50 hover:text-indigo-700 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700 dark:hover:bg-slate-800"
                                } disabled:opacity-60`}
                              >
                                {isBusy && (
                                  <Loader2 className="h-3 w-3 animate-spin" />
                                )}
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                      <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                        {translations[rev.id]?.activeLang &&
                        translations[rev.id].activeLang !== "English"
                          ? translations[rev.id][translations[rev.id].activeLang]
                          : rev.comment}
                      </p>
                      {translations[rev.id]?.error && (
                        <p className="mt-2 text-xs text-amber-700 dark:text-amber-400">
                          {translations[rev.id].error}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
