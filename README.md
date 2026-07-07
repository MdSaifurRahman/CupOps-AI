# CupOps AI — FIFA World Cup 2026 Command Center

A GenAI-enabled multi-venue operations command center for FIFA World Cup 2026 tournament organizers. Monitor 16 host stadiums across USA, Mexico, and Canada with real-time telemetry, AI-generated situation briefs, and decision-support chat powered by Google Gemini.

**Live Demo:** [Deploy to Vercel](https://vercel.com/new) — add your URL here after deployment.

**Repository:** [github.com/MdSaifurRahman/CupOps-AI](https://github.com/MdSaifurRahman/CupOps-AI)

## Problem

FIFA World Cup 2026 spans 16 venues, 48 teams, and 104 matches across three countries. Tournament organizers need unified situational awareness, cross-venue decision support, and rapid incident triage — capabilities that fragmented venue systems cannot provide alone.

**CupOps AI** gives organizers a single pane of glass: live venue telemetry, alert feeds, sustainability/accessibility monitoring, and Gemini-powered operational intelligence.

## Features

- **16-Venue Status Grid** — crowd density, gate wait times, transport load, accessibility alerts
- **Live Alert Feed** — simulated real-time incidents with triage priority and suggested actions
- **AI Situation Brief** — Gemini-generated executive summary, risk matrix, and action items
- **Decision Support Chat** — natural-language queries grounded in live telemetry
- **Multilingual Export** — brief generation in Spanish for tri-nation ops staff
- **Sustainability & Accessibility Panels** — energy metrics, wheelchair queues, sensory zone capacity

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, Vite, TypeScript, Tailwind CSS |
| AI | Google Gemini 2.0 Flash via `@google/generative-ai` |
| API | Vercel serverless function (`/api/brief`) |
| Data | Simulated telemetry (no external DB) |
| Deploy | Vercel |

## Quick Start

```bash
# Clone your public GitHub repo
git clone https://github.com/MdSaifurRahman/CupOps-AI.git
cd CupOps-AI

# Install dependencies
npm install

# Configure Gemini API key
cp .env.example .env
# Edit .env and set GEMINI_API_KEY=your_key_here
# Get a key at: https://aistudio.google.com/apikey

# Run locally
npm run dev
```

Open http://localhost:5173

### Local API (Vercel Dev)

For Gemini features locally, use the Vercel CLI:

```bash
npm i -g vercel
vercel dev
```

Set `GEMINI_API_KEY` in Vercel project settings or `.env` for local dev.

## Deploy to Vercel

1. Push code first: `./scripts/push.sh` (see [`AUTH_FIX.md`](AUTH_FIX.md) if auth fails)
2. Import repo at [vercel.com/new](https://vercel.com/new) → **MdSaifurRahman/CupOps-AI**
3. Add environment variable: `GEMINI_API_KEY`
4. Deploy — or run `./scripts/deploy.sh` from CLI
5. Update the **Live Demo** line above with your Vercel URL and push again

## Architecture

```
Browser (React Dashboard)
    │
    ├── Simulated telemetry (5s tick) ──► Venue grid, alerts, panels
    │
    └── POST /api/brief ──► Vercel serverless ──► Google Gemini
              │
              ├── mode: brief  → Situation brief (EN/ES)
              └── mode: chat   → Decision support Q&A
```

## Prompt Strategy

### System Prompt (Ops Brief)
```
You are CupOps AI, the FIFA World Cup 2026 tournament operations advisor.
Respond with: (1) Executive Summary, (2) Risk Matrix, (3) Action Items, (4) Cross-venue impacts.
Ground every claim in the provided data. Never invent venue names or metrics not in context.
```

### Context Injection
Each request includes a JSON telemetry snapshot: all 16 venues, active alerts, and live match schedule. This grounds Gemini responses in actual dashboard state.

### Few-Shot Triage
Example alert → priority → action pairs stabilize output format for incident response.

### Fallback Mode
If Gemini API is unavailable, a rules-based brief generator produces structured output from telemetry thresholds.

## FIFA World Cup 2026 Context

- **16 venues:** 11 USA, 3 Mexico, 2 Canada
- **48 teams, 104 matches**
- Focus areas: operational intelligence, crowd management, accessibility, transport, sustainability, multilingual assistance

## Submission Checklist (PromptWars)

- [x] Public GitHub repo created — [MdSaifurRahman/CupOps-AI](https://github.com/MdSaifurRahman/CupOps-AI)
- [ ] Only `main` branch (no feature branches)
- [ ] Repo size < 10 MB (no `node_modules` committed)
- [ ] `.env` not committed; `.env.example` present
- [ ] Live demo URL in README
- [ ] Submit repo URL on [Hack2skill Portal](https://hack2skill.com/event/pwvirtual1) — see [`HACK2SKILL.md`](HACK2SKILL.md)

## License

MIT
