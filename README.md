# Pop News

A lean, iMessage-based morning news delivery service. Each user receives one iMessage each morning with 3–5 clean bullet points covering their chosen topics (sports, general news, financial markets), delivered in an apolitical, bias-free tone.

## Architecture

- **Frontend** — Next.js 14 (Vercel): signup flow + admin dashboard
- **Scraper** — Python FastAPI + APScheduler: RSS/NewsAPI aggregation, OpenAI summarization
- **Messenger** — Node.js: BlueBubbles iMessage or Twilio SMS (modular adapter)
- **Database** — PostgreSQL via Supabase

## Quick Start

### 1. Database

Create a Supabase project and run `db/schema.sql` in the SQL editor.

### 2. Environment

Copy `.env.example` to `.env` in each service directory and fill in values.

### 3. Run Locally

```bash
# Messenger (Node)
cd messenger && npm install && npm start

# Scraper + Scheduler (Python)
cd scraper && pip install -r requirements.txt && uvicorn main:app --reload

# Frontend (Next.js)
cd frontend && npm install && npm run dev
```

### 4. Deploy

- **Frontend:** Vercel
- **Scraper:** Railway (Python)
- **Messenger:** Railway (Node.js)
- **DB:** Supabase

## Non-Negotiable Rules

- Zero political framing in summarization
- One message per user per day
- iMessage only (Twilio SMS fallback)
- Calm, clean, human tone
- All times respect user timezone
