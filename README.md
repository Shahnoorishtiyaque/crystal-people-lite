# Crystal People (Lite) — Monthly Performance Check-Ins

An internal monthly performance check-in tool built for **Crystal Group's** 20-member operations team using **React 19 (JavaScript/JSX)**, **Vite**, **React Router**, **Tailwind CSS**, **Supabase**, and **Google Gemini / Groq Free AI API**.

## Features
- **Simple Role Login (`/`)**: 1-click sign-in as **Operations Manager** or any of the **20 hardcoded employees**.
- **Manager Dashboard (`/manager`)**:
  - Track monthly review completion (`X / 20` progress bar), team average, and follow-up flags.
  - Score employees **1–5** across **Output Quality**, **Attendance**, and **Teamwork** with written feedback.
  - **AI Review Coach**: Checks score–comment alignment and refines rough manager notes into clear, specific feedback.
  - **AI Team Pulse**: Summarizes monthly team strengths, attention areas, and 2 recommended manager actions.
- **Employee Timeline (`/employee`)**:
  - Clean vertical timeline of monthly scores, averages, and manager feedback.
  - **AI Growth & Trajectory Summary**: Summarizes multi-month progress and suggests 1 concrete goal for next month.
- **Supabase Persistence (`supabase/schema.sql`)**: One row per monthly review (`employee_id`, `review_month`, 3 dimension scores, generated `average_score`, `comment`, `created_at`). Includes a local demo fallback if Supabase keys are not yet configured.

## Quick Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure Supabase**:
   - Create a free project at [supabase.com](https://supabase.com).
   - Open **SQL Editor** and run [`supabase/schema.sql`](./supabase/schema.sql) to create the `reviews` table and seed sample October/November 2026 history.

3. **Set environment variables**:
   - Copy `.env.example` to `.env.local`:
     ```bash
     cp .env.example .env.local
     ```
   - Fill in `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and a free `GEMINI_API_KEY` from [Google AI Studio](https://aistudio.google.com/apikey) (or `GROQ_API_KEY`).

4. **Run locally**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173`.
