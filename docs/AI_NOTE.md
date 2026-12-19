# Short Note: AI Design Choices & Future Improvements

## Why I Used AI the Way I Did
In a 20-person cold-chain warehouse team, managers are busy on the floor and often write hurried, vague notes ("good job" or "late twice"), while employees rarely get a clear picture of how their performance is trending over several months. Instead of adding a generic chatbot, I placed AI at three high-leverage moments in the actual workflow:

1. **AI Review Coach (Score–Comment Alignment & Clarity)**: When a manager drafts feedback, the AI checks whether the written note matches the 1–5 scores (flagging contradictions like a 5/5 Attendance score paired with a note about absences) and refines rough bullet points into specific, respectful feedback without inventing facts.
2. **AI Team Pulse (Manager Monthly Digest)**: Summarizes all reviews for the selected month into one headline, the team's top strength, an attention area, and two concrete manager actions—turning 20 individual rows into an actionable operational brief.
3. **AI Growth & Trajectory Summary (Employee Timeline)**: Reads an employee's chronological history and translates raw numbers into a clear narrative of where they improved and one practical focus area for next month.

## What I Would Improve With More Time
- **Real Auth & Role-Based RLS**: Replace the hardcoded role switcher with Supabase Auth (magic link / phone OTP for warehouse staff) and strict Row Level Security so employees can only read their own rows.
- **Shift & Warehouse Integrations**: Pull attendance metrics directly from biometric/gate logs or WhatsApp check-in bots so managers verify rather than manually recall attendance.
- **Multilingual Feedback**: Add one-click Hindi/Bengali translation on the Employee Timeline so floor staff across Kolkata hubs can read manager feedback in their preferred language.
- **Cycle Reminders & Audit Trail**: Automated monthly Slack/WhatsApp reminders for pending reviews and edit history tracking when a review is updated.
