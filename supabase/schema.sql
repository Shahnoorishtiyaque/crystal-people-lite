-- Crystal People (Lite) — Supabase Schema
-- Run this in your Supabase SQL Editor to create the reviews table and seed sample history.

CREATE TABLE IF NOT EXISTS public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id TEXT NOT NULL,
  employee_name TEXT NOT NULL,
  employee_role TEXT NOT NULL,
  department TEXT NOT NULL,
  review_month TEXT NOT NULL, -- Format: YYYY-MM (e.g., '2026-12')
  output_quality SMALLINT NOT NULL CHECK (output_quality BETWEEN 1 AND 5),
  attendance SMALLINT NOT NULL CHECK (attendance BETWEEN 1 AND 5),
  teamwork SMALLINT NOT NULL CHECK (teamwork BETWEEN 1 AND 5),
  average_score NUMERIC(3, 2) GENERATED ALWAYS AS (
    ROUND(((output_quality + attendance + teamwork)::numeric / 3.0), 2)
  ) STORED,
  comment TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT unique_employee_month UNIQUE (employee_id, review_month)
);

-- Index for fast employee timeline queries and monthly manager dashboards
CREATE INDEX IF NOT EXISTS idx_reviews_employee_month
  ON public.reviews (employee_id, review_month DESC);

CREATE INDEX IF NOT EXISTS idx_reviews_month
  ON public.reviews (review_month);

-- Enable Row Level Security with prototype-friendly policy (no full auth required per brief)
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.reviews TO anon, authenticated;

DROP POLICY IF EXISTS "Allow public prototype access" ON public.reviews;
CREATE POLICY "Allow public prototype access"
  ON public.reviews
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- Seed sample historical reviews (Oct & Nov 2026) so Employee Timelines and AI Trends work immediately
INSERT INTO public.reviews (employee_id, employee_name, employee_role, department, review_month, output_quality, attendance, teamwork, comment, created_at)
VALUES
  ('emp-01', 'Aarav Sharma', 'Cold Room Supervisor', 'Warehouse Ops', '2026-10', 4, 4, 5, 'Maintained -18C chamber logs accurately across peak festive dispatch. Helped onboard two new loaders.', '2026-10-30T11:15:00Z'),
  ('emp-01', 'Aarav Sharma', 'Cold Room Supervisor', 'Warehouse Ops', '2026-11', 5, 5, 5, 'Zero temperature excursions all month and cut morning dispatch handover time by 15 minutes.', '2026-11-29T16:40:00Z'),
  ('emp-02', 'Priya Nair', 'Inventory & WMS Clerk', 'Inventory', '2026-10', 4, 3, 4, 'Accurate batch reconciliation, though arrived late twice during early morning shift.', '2026-10-30T11:25:00Z'),
  ('emp-02', 'Priya Nair', 'Inventory & WMS Clerk', 'Inventory', '2026-11', 5, 5, 4, 'Perfect attendance in November and caught a supplier expiry mismatch before cold room intake.', '2026-11-29T16:55:00Z'),
  ('emp-03', 'Rohan Das', 'Forklift Operator', 'Warehouse Ops', '2026-10', 4, 4, 3, 'Safe pallet stacking in Zone B; needs to communicate dock readiness earlier to loaders.', '2026-10-30T11:40:00Z'),
  ('emp-03', 'Rohan Das', 'Forklift Operator', 'Warehouse Ops', '2026-11', 4, 4, 5, 'Much stronger coordination with the dispatch team during evening rush.', '2026-11-29T17:10:00Z'),
  ('emp-04', 'Sneha Kulkarni', 'Quality & Food Safety Inspector', 'Quality Assurance', '2026-10', 5, 5, 4, 'Thorough dairy and frozen produce checks; zero customer quality complaints.', '2026-10-30T12:00:00Z'),
  ('emp-04', 'Sneha Kulkarni', 'Quality & Food Safety Inspector', 'Quality Assurance', '2026-11', 5, 4, 5, 'Trained floor staff on FSSAI cold-chain labeling standards.', '2026-11-29T17:20:00Z'),
  ('emp-05', 'Vikram Yadav', 'Dispatch Coordinator', 'Logistics', '2026-10', 3, 3, 4, 'Handled route sheets well on regular days, but struggled with last-minute order changes.', '2026-10-30T12:15:00Z'),
  ('emp-05', 'Vikram Yadav', 'Dispatch Coordinator', 'Logistics', '2026-11', 4, 4, 4, 'Noticeable improvement in re-routing delayed trucks and keeping clients updated.', '2026-11-29T17:35:00Z'),
  ('emp-06', 'Meera Joshi', 'Procurement Executive', 'Procurement', '2026-11', 4, 5, 5, 'Negotiated faster packaging turnaround and supported warehouse stock-take.', '2026-11-29T17:45:00Z'),
  ('emp-07', 'Karan Verma', 'Fleet Loader', 'Logistics', '2026-11', 3, 2, 4, 'Good loading speed when on floor, but three unscheduled absences impacted morning dock.', '2026-11-29T18:00:00Z')
ON CONFLICT (employee_id, review_month) DO NOTHING;
