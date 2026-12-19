# Short Note: AI Design Choices & Future Improvements

## Why I Used AI the Way I Did
In a 20-person cold-chain warehouse team across Kolkata hubs, managers are busy on the floor and often write hurried, vague notes ("good job" or "late twice"), while employees may be more comfortable reading feedback in **Hindi or Bengali** rather than English. Instead of adding a decorative chatbot, I integrated **Groq GPT-OSS 120B** (`openai/gpt-oss-120b`, free tier via server-side `/api/ai`) at four genuinely useful moments in the workflow:

1. **Crystal AI Review Coach (Manager)**: Checks whether a manager's written draft aligns with the 1–5 scores (flagging contradictions such as praise paired with a 2/5 Attendance score) and suggests clear, respectful feedback grounded strictly in the manager's notes without inventing facts.
2. **AI Team Pulse (Manager Monthly Digest)**: Turns up to 20 monthly reviews into one crisp headline, the team's top strength, an attention area (e.g., low-attendance follow-up), and two concrete manager actions.
3. **Crystal AI Personal Growth Summary (Employee Timeline)**: Translates an employee's multi-month history into a readable trajectory narrative, consistent strength, and one practical goal for next month.
4. **Multilingual Feedback Translation (English / हिन्दी / বাংলা)**: Enables managers to draft feedback in English, Hindi, or Bengali and translate with 1 click, while employees can toggle any timeline review comment between English, Hindi, and Bengali (cached per review to avoid redundant API calls).

All AI outputs are strictly labeled as *Suggestions*, run with low temperature (`0.3`) and forced JSON mode (`response_format: { type: "json_object" }`), and **never** modify official scores or write to the database automatically.

## What I Would Improve With More Time
- **Real Auth & Role-Based RLS**: Replace the hardcoded role switcher with Supabase Auth (magic link / phone OTP for warehouse staff) and strict JWT-scoped Row Level Security (`auth.uid()`).
- **Dynamic Employee Management**: Move the 20-employee roster into a dedicated `employees` table with full CRUD (onboarding/offboarding).
- **Shift & Warehouse Integrations**: Pull attendance directly from biometric/gate logs or WhatsApp check-in bots so managers verify rather than manually recall attendance.
- **Voice-to-Review & Cycle Reminders**: Let floor managers dictate quick reviews in Hindi/Bengali/English and send automated monthly reminders for pending check-ins.
