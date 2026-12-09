# Crystal People (Lite)

A simple internal tool for monthly performance check-ins. Managers score team members on three dimensions and write feedback. Employees see their score history in a timeline. Gemini is built into the workflow to improve feedback quality, summarise trends, plan improvements and answer HR questions.

**Live app:** `https://crystal-people-lite-iota.vercel.app/`
**GitHub:** `https://github.com/Soubhik1000/crystal-people-lite`

![Login page](docs/screenshots/01-login.png)

---

## Demo logins

| Role | Email | Password |
|---|---|---|
| Manager | `manager@crystal.com` | `manager123` |
| Employee | `aarav@crystal.com` | `employee123` |

Every employee uses `firstname@crystal.com` with the password `employee123`. The sign-in page also has one-click demo buttons.

---

## Part 1: User guide

### Manager

**1. Review your team.** The dashboard shows how many people are reviewed for the selected month and who is still pending. Use the month dropdown to go back and add or edit past reviews.

![Manager dashboard](docs/screenshots/02-manager-dashboard.png)

**2. Score and comment.** Pick a team member, give a 1 to 5 score for Output quality, Attendance and Teamwork, and write feedback. Submitting again for the same month updates the review instead of creating a duplicate.

**3. Check with AI (optional).** Click **Check with AI** before submitting. It tells you whether the comment matches the scores, how specific the feedback is, and suggests a clearer rewrite you can accept with one click. If you edit the comment afterwards, the panel dims to show the check is out of date.

![AI feedback check](docs/screenshots/03-ai-feedback-check.png)

**4. Improvement plan.** If a review averages below 3, an **Improvement plan** card appears with a focus area, three concrete actions with timeframes, and how to measure progress.

![Improvement plan](docs/screenshots/04-improvement-plan.png)

**5. Ask the HR assistant.** Click **Ask HR assistant** (bottom right) and ask in plain English, for example:
- Who hasn't been reviewed this month?
- Who are the lowest scorers this month?
- Whose scores are declining?
- How is Aarav doing over the last 3 months?

Each answer shows which data checks the assistant used.

![HR assistant](docs/screenshots/05-hr-assistant.png)

### Employee

**1. See your progress.** The dashboard shows your latest average, the change since last month, and the number of reviews received.

**2. Read the AI summary.** A plain-English summary of your last three months with suggested next steps. It is cached, so it loads instantly and only regenerates when a review changes.

**3. Browse the timeline.** Every monthly review with its scores and the manager's written feedback, plus a trend chart of your average score.

![Employee dashboard](docs/screenshots/06-employee-dashboard.png)

---

## Part 2: Technical documentation

### Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 14 (App Router), JavaScript |
| Database | Supabase (Postgres) |
| AI | Google Gemini (`gemini-flash-lite-latest`, with fallback to `gemini-2.5-flash`) |
| Hosting | Vercel |

### Architecture

```
Browser (React client components)
   │
   ├── Supabase JS client ──► Postgres (employees, reviews, ai_summaries)
   │
   └── fetch /api/ai/*  ──►  Next.js route handlers (server only)
                                  │
                                  ├── Gemini API (key stays on the server)
                                  └── Supabase (read-only tools for the HR chat)
```

### Project structure

```
src/
├── app/
│   ├── page.js                  # Login
│   ├── manager/page.js          # Manager dashboard
│   ├── employee/page.js         # Employee dashboard
│   └── api/ai/
│       ├── feedback/route.js    # Comment/score consistency check + rewrite
│       ├── summary/route.js     # 3-month trend summary (cached)
│       ├── plan/route.js        # Improvement plan for low scorers
│       └── chat/route.js        # HR assistant (function calling)
├── components/                  # Shell, ReviewForm, ScorePicker, Timeline,
│                                # TrendChart, AiSummary, ImprovementPlan, HrChat
└── lib/
    ├── supabase.js              # Supabase client
    ├── gemini.js                # Gemini client with retry + model fallback
    ├── hrTools.js               # Read-only tools the HR assistant can call
    ├── users.js                 # Hardcoded users
    ├── auth.js                  # Session helpers (localStorage)
    └── utils.js                 # Months, averages, shared constants
supabase/schema.sql              # Tables, policies, grants, seed data
```

### Data model

| Table | Purpose | Key columns |
|---|---|---|
| `employees` | The 20 team members | `id`, `name`, `title` |
| `reviews` | One row per employee per month | `employee_id`, `month` (YYYY-MM), `output_quality`, `attendance`, `teamwork` (1 to 5), `comment`, `created_at` |
| `ai_summaries` | Cached employee summaries | `employee_id`, `signature`, `trend`, `summary`, `actions` |

`reviews` has a unique constraint on (`employee_id`, `month`) and check constraints keeping scores between 1 and 5.

### Setup

```bash
git clone https://github.com/Soubhik1000/crystal-people-lite
cd crystal-people-lite
npm install
```

1. Create a Supabase project and run `supabase/schema.sql` in the SQL Editor.
2. Copy `.env.example` to `.env.local` and fill it in:

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase publishable (anon) key |
| `GEMINI_API_KEY` | Google AI Studio key (server only) |
| `GEMINI_MODEL` | Optional. Default `gemini-flash-lite-latest` |
| `GEMINI_FALLBACK_MODEL` | Optional. Default `gemini-2.5-flash` |

3. Run `npm run dev` and open `http://localhost:3000`.

### Deployment

Push to GitHub, import the repo in Vercel, add the same environment variables in Project Settings, and deploy.

### AI features

| Feature | Where | How it works |
|---|---|---|
| Feedback check | Manager form | Sends scores and comment to Gemini and gets back JSON: consistent (true/false), issues, specificity (1 to 5) and a rewrite that adds no invented facts |
| Trend summary | Employee page | Summarises the last 3 reviews and suggests actions. Cached in `ai_summaries` against a hash of those reviews, so it regenerates only when the data changes |
| Improvement plan | Manager page, below 3 average | Returns a focus area, three timed actions and a check-in measure |
| HR assistant | Manager page | Gemini function calling over five fixed read-only tools (`get_review_status`, `get_lowest_scorers`, `get_employee_history`, `get_team_overview`, `get_declining_employees`). The model chooses a tool, the server runs the query, and the model phrases the result |

Reliability: Gemini calls retry on 429, 500 and 503 errors, then fall back to a second model. Users see a friendly message if the AI is still unavailable, and the core review flow never depends on AI.

---

## Part 3: Why I used AI this way

I wanted AI to sit inside the review workflow, not beside it. A button that only generates text adds little. The useful moments in a review process are when the manager writes feedback, when an employee tries to understand their progress, and when HR needs an answer from the data.

- **Feedback check.** The weakest part of any review system is the data entered into it: vague comments like "good job", or scores that contradict the text. Catching this while the manager is still writing improves every review downstream, so I used AI as a quality check there. The rewrite never adds facts, and it uses `[add example]` placeholders where detail is missing.
- **Trend summary and improvement plan.** Numbers on a timeline don't tell an employee what to do next. A short summary and concrete actions turn history into direction. I cache the summary so it is fast and cheap.
- **HR assistant with function calling.** I did not let the model write SQL or answer from memory. It can only pick from five read-only tools, so every number in an answer comes from the database, and the chat shows which tools it used. This makes answers checkable and keeps the assistant from inventing names or scores.
- **Gemini Flash Lite.** It is free, fast, and good enough for short structured outputs, which is what every feature here needs. The 503 errors I hit during testing led me to add retries and a fallback model.

### What I would improve with more time

1. **Real authentication.** Users are hardcoded and the database policies are open, which is fine for a prototype but means anyone with the public key could read other people's reviews. I would use Supabase Auth with row-level security: employees see only their own rows, managers see their team.
2. **Evaluate the AI.** Build a small labelled set of reviews with known score and comment mismatches, and measure how often the consistency check is right before trusting it.
3. **Guard against prompt injection.** Review comments are untrusted text sent to the model. The chat tools are read-only, which limits the harm, but I would sanitise inputs and log AI calls for audit.
4. **Rate limiting and usage tracking** on the AI routes to protect the free quota.
5. **Manager reminders** when reviews are still pending near the end of the month, and a team-level trend view.
6. **Human-in-the-loop by design.** AI suggestions are never saved automatically. I would keep that rule and add a record of when a manager accepted an AI rewrite.

---

## Screenshots to add

Save images in `docs/screenshots/` with these names:

| File | What to capture |
|---|---|
| `01-login.png` | Login page |
| `02-manager-dashboard.png` | Manager page with an employee selected |
| `03-ai-feedback-check.png` | AI check panel showing a rewrite suggestion |
| `04-improvement-plan.png` | Improvement plan card for a low scorer |
| `05-hr-assistant.png` | HR chat answering a question, with "Checked:" chips visible |
| `06-employee-dashboard.png` | Employee page with summary, chart and timeline |