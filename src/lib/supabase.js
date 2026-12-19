import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    !supabaseUrl.includes("your-project-id") &&
    !supabaseAnonKey.includes("your-supabase-anon-key")
);

let client = null;

export function getSupabaseClient() {
  if (!isSupabaseConfigured || !supabaseUrl || !supabaseAnonKey) {
    return null;
  }
  if (!client) {
    client = createClient(supabaseUrl, supabaseAnonKey);
  }
  return client;
}

const DEMO_STORAGE_KEY = "crystal_people_demo_reviews_v1";

const INITIAL_DEMO_REVIEWS = [
  {
    id: "demo-1",
    employee_id: "emp-01",
    employee_name: "Aarav Sharma",
    employee_role: "Cold Room Supervisor",
    department: "Warehouse Ops",
    review_month: "2026-10",
    output_quality: 4,
    attendance: 4,
    teamwork: 5,
    average_score: 4.33,
    comment: "Maintained -18C chamber logs accurately across peak festive dispatch. Helped onboard two new loaders.",
    created_at: "2026-10-30T11:15:00Z",
  },
  {
    id: "demo-2",
    employee_id: "emp-01",
    employee_name: "Aarav Sharma",
    employee_role: "Cold Room Supervisor",
    department: "Warehouse Ops",
    review_month: "2026-11",
    output_quality: 5,
    attendance: 5,
    teamwork: 5,
    average_score: 5.0,
    comment: "Zero temperature excursions all month and cut morning dispatch handover time by 15 minutes.",
    created_at: "2026-11-29T16:40:00Z",
  },
  {
    id: "demo-3",
    employee_id: "emp-02",
    employee_name: "Priya Nair",
    employee_role: "Inventory & WMS Clerk",
    department: "Inventory",
    review_month: "2026-10",
    output_quality: 4,
    attendance: 3,
    teamwork: 4,
    average_score: 3.67,
    comment: "Accurate batch reconciliation, though arrived late twice during early morning shift.",
    created_at: "2026-10-30T11:25:00Z",
  },
  {
    id: "demo-4",
    employee_id: "emp-02",
    employee_name: "Priya Nair",
    employee_role: "Inventory & WMS Clerk",
    department: "Inventory",
    review_month: "2026-11",
    output_quality: 5,
    attendance: 5,
    teamwork: 4,
    average_score: 4.67,
    comment: "Perfect attendance in November and caught a supplier expiry mismatch before cold room intake.",
    created_at: "2026-11-29T16:55:00Z",
  },
  {
    id: "demo-5",
    employee_id: "emp-03",
    employee_name: "Rohan Das",
    employee_role: "Forklift Operator",
    department: "Warehouse Ops",
    review_month: "2026-10",
    output_quality: 4,
    attendance: 4,
    teamwork: 3,
    average_score: 3.67,
    comment: "Safe pallet stacking in Zone B; needs to communicate dock readiness earlier to loaders.",
    created_at: "2026-10-30T11:40:00Z",
  },
  {
    id: "demo-6",
    employee_id: "emp-03",
    employee_name: "Rohan Das",
    employee_role: "Forklift Operator",
    department: "Warehouse Ops",
    review_month: "2026-11",
    output_quality: 4,
    attendance: 4,
    teamwork: 5,
    average_score: 4.33,
    comment: "Much stronger coordination with the dispatch team during evening rush.",
    created_at: "2026-11-29T17:10:00Z",
  },
  {
    id: "demo-7",
    employee_id: "emp-04",
    employee_name: "Sneha Kulkarni",
    employee_role: "Quality & Food Safety Inspector",
    department: "Quality Assurance",
    review_month: "2026-10",
    output_quality: 5,
    attendance: 5,
    teamwork: 4,
    average_score: 4.67,
    comment: "Thorough dairy and frozen produce checks; zero customer quality complaints.",
    created_at: "2026-10-30T12:00:00Z",
  },
  {
    id: "demo-8",
    employee_id: "emp-05",
    employee_name: "Vikram Yadav",
    employee_role: "Dispatch Coordinator",
    department: "Logistics",
    review_month: "2026-11",
    output_quality: 4,
    attendance: 4,
    teamwork: 4,
    average_score: 4.0,
    comment: "Noticeable improvement in re-routing delayed trucks and keeping clients updated.",
    created_at: "2026-11-29T17:35:00Z",
  },
  {
    id: "demo-9",
    employee_id: "emp-07",
    employee_name: "Karan Verma",
    employee_role: "Fleet Loader",
    department: "Logistics",
    review_month: "2026-11",
    output_quality: 3,
    attendance: 2,
    teamwork: 4,
    average_score: 3.0,
    comment: "Good loading speed when on floor, but three unscheduled absences impacted morning dock.",
    created_at: "2026-11-29T18:00:00Z",
  },
];

function getDemoReviews() {
  if (typeof window === "undefined") return INITIAL_DEMO_REVIEWS;
  const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
  if (!raw) {
    window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(INITIAL_DEMO_REVIEWS));
    return INITIAL_DEMO_REVIEWS;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return INITIAL_DEMO_REVIEWS;
  }
}

function saveDemoReviews(records) {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(records));
  }
}

export async function fetchAllReviews() {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return { reviews: getDemoReviews(), source: "demo" };
  }

  const { data, error } = await supabase
    .from("reviews")
    .select("*")
    .order("review_month", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) {
    return {
      reviews: getDemoReviews(),
      source: "demo",
      error: error.message,
    };
  }

  return { reviews: data ?? [], source: "supabase" };
}

export async function fetchEmployeeReviews(employeeId) {
  const supabase = getSupabaseClient();
  if (!supabase) {
    const filtered = getDemoReviews()
      .filter((r) => r.employee_id === employeeId)
      .sort((a, b) => b.review_month.localeCompare(a.review_month));
    return { reviews: filtered, source: "demo" };
  }

  const { data, error } = await supabase
    .from("reviews")
    .select("*")
    .eq("employee_id", employeeId)
    .order("review_month", { ascending: false });

  if (error) {
    const filtered = getDemoReviews().filter((r) => r.employee_id === employeeId);
    return { reviews: filtered, source: "demo", error: error.message };
  }

  return { reviews: data ?? [], source: "supabase" };
}

export async function upsertReview(input) {
  const avg = Number(
    ((input.output_quality + input.attendance + input.teamwork) / 3).toFixed(2)
  );
  const supabase = getSupabaseClient();

  if (!supabase) {
    const existing = getDemoReviews();
    const record = {
      id: `demo-${input.employee.id}-${input.review_month}`,
      employee_id: input.employee.id,
      employee_name: input.employee.name,
      employee_role: input.employee.role,
      department: input.employee.department,
      review_month: input.review_month,
      output_quality: input.output_quality,
      attendance: input.attendance,
      teamwork: input.teamwork,
      average_score: avg,
      comment: input.comment.trim(),
      created_at: new Date().toISOString(),
    };
    const next = [
      record,
      ...existing.filter(
        (r) =>
          !(
            r.employee_id === input.employee.id &&
            r.review_month === input.review_month
          )
      ),
    ];
    saveDemoReviews(next);
    return { review: record, source: "demo" };
  }

  const payload = {
    employee_id: input.employee.id,
    employee_name: input.employee.name,
    employee_role: input.employee.role,
    department: input.employee.department,
    review_month: input.review_month,
    output_quality: input.output_quality,
    attendance: input.attendance,
    teamwork: input.teamwork,
    comment: input.comment.trim(),
    created_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from("reviews")
    .upsert(payload, { onConflict: "employee_id,review_month" })
    .select()
    .single();

  if (error || !data) {
    throw new Error(error?.message || "Failed to save review to Supabase");
  }

  return { review: data, source: "supabase" };
}
