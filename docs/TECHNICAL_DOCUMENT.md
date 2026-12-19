# Crystal People (Lite) — One-Page Technical Document

**Author:** Shahnoor Ishtiyaque | **Stack:** React 19 (Vite, React Router, JavaScript/JSX), Tailwind CSS, Recharts, Supabase (PostgreSQL), Vercel Serverless Functions, Groq GPT-OSS 120B (with optional Gemini 2.5 Flash)

---

## 1. System Architecture
The application uses a clean React SPA + lightweight serverless API architecture optimized for fast iteration and zero-ops deployment on Vercel:
- **React Frontend (`src/pages/`, `src/components/`)**: Client-side views routed with `react-router-dom` for Role Login (`/`), Manager Check-In Console (`/manager`), and Employee Timeline (`/employee`).
- **Database Layer (`src/lib/supabase.js`, `supabase/schema.sql`)**: Connects directly to Supabase PostgreSQL via `@supabase/supabase-js`. If `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` are absent during local evaluation, it automatically falls back to a seeded `localStorage` store and surfaces a clear status badge in the top bar.
- **Serverless AI Gateway (`api/ai.js`, `src/lib/aiHandler.js`)**: Keeps `GROQ_API_KEY` / `GEMINI_API_KEY` off the browser. Runs as a Vercel Serverless Function in production and via a Vite dev middleware in local development (`npm run dev`).

## 2. Data Model (`public.reviews`)
Each monthly check-in is stored as **one row per employee per month**, enforced by `UNIQUE (employee_id, review_month)`:
- `id` (`UUID`, PK)
- `employee_id`, `employee_name`, `employee_role`, `department` (`TEXT`)
- `review_month` (`TEXT`, `YYYY-MM`)
- `output_quality`, `attendance`, `teamwork` (`SMALLINT`, `CHECK 1..5`)
- `average_score` (`NUMERIC(3,2)`, Postgres `GENERATED ALWAYS` column)
- `comment` (`TEXT`)
- `created_at` (`TIMESTAMPTZ`)

Indexes on `(employee_id, review_month DESC)` and `(review_month)` keep both employee timeline reads and monthly manager dashboards fast.

## 3. Core User Flows
1. **Simple Login**: Hardcoded Manager account (`Siddharth Sen`) and 20 searchable Crystal Group employees (Cold Room Supervisor, Forklift Operator, Dispatch Coordinator, etc.) stored in `src/data/employees.js`.
2. **Manager Dashboard**: Select a month, view KPI cards and the Department Average bar chart, filter the 20-person roster (`All / Pending / Reviewed`), score 1–5 across the 3 dimensions, use **Crystal AI Review Coach** or **English / हिन्दी / বাংলা** translation, and upsert directly to Supabase.
3. **Employee Dashboard**: Displays summary metrics, 3 domain progress cards, a **Recharts** performance trend chart, a chronological timeline with **English / हिन्दी / বাংলা** translation pills, and an on-demand **Crystal AI Personal Growth Summary**.

## 4. Security & Reliability Trade-offs
- **Prototype Auth**: Per the brief, authentication is intentionally lightweight (`localStorage` session + permissive RLS policy) to prioritize speed of testing. For production, Supabase Auth + JWT-scoped RLS policies (`auth.uid() = employee_id` or `role = 'manager'`) would replace the hardcoded selector.
- **Server-Side AI**: All LLM calls run through `/api/ai` so `GEMINI_API_KEY` is never exposed in the Vite client bundle, and responses are strictly parsed as JSON.
