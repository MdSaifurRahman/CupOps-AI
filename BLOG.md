# CupOps AI — Technical Blog Draft

## Building a GenAI Command Center for FIFA World Cup 2026

### The Problem

When 48 nations compete across 16 stadiums in three countries, tournament organizers face an coordination challenge unlike any prior World Cup. Crowd surges at MetLife Stadium affect regional transit in New York. Accessibility incidents at Estadio Azteca require Spanish-language comms. Sustainability metrics at BC Place tie into Canada's carbon reporting requirements.

Traditional venue management systems operate in silos. There is no unified decision layer.

### My Approach: Prompt-Driven Development with Google Antigravity

I built **CupOps AI** using iterative prompts in Google Antigravity, following a sprint-based workflow:

1. **Sprint 1 — Data layer:** Seed all 16 FIFA 2026 venues with capacities and countries. Build a simulated telemetry engine that ticks every 5 seconds with threshold-based alert generation.

2. **Sprint 2 — Dashboard UI:** Dark ops-center aesthetic with venue status cards, live alert feed, and sustainability/accessibility panels. Color-coded severity (green/amber/red) for at-a-glance triage.

3. **Sprint 3 — GenAI integration:** Vercel serverless proxy to Gemini 2.0 Flash. Structured prompt with system instructions, JSON context injection, and few-shot triage examples.

### Prompt Strategy (The Differentiator)

The key insight: **ground Gemini in structured telemetry, not free-form questions.**

Each brief request sends a JSON snapshot:
```json
{
  "timestamp": "2026-07-08T14:30:00Z",
  "venues": [{ "id": "metlife", "crowdPct": 87, "status": "elevated" }],
  "alerts": [{ "venueName": "MetLife Stadium", "severity": "high", "message": "..." }],
  "activeMatches": [{ "homeTeam": "USA", "awayTeam": "Brazil", "venueName": "MetLife Stadium" }]
}
```

The system prompt enforces four output sections: Executive Summary, Risk Matrix, Action Items (with owner + ETA), and Cross-Venue Impacts. A few-shot triage example stabilizes the response format.

For multilingual support, a single line appended to the prompt: `Respond entirely in Spanish.` — no separate model or translation pipeline needed.

### Architecture Decisions

- **Simulated data** over real APIs: keeps the repo under 10 MB, no API keys for telemetry, demo works offline
- **Vercel serverless** over Express: zero server management, API key stays server-side
- **Fallback brief generator**: rules-based output when Gemini is unavailable — demo never breaks
- **Single branch, public GitHub**: matches PromptWars submission requirements

### What I Learned

Prompt engineering for operational intelligence is different from chatbot design. The model needs constraints (ground in data, structured sections, no hallucinated venues) more than creativity. Few-shot examples matter more than long system prompts.

The biggest win: passing live dashboard state as JSON context makes Gemini responses feel like a real command center advisor, not a generic AI chat.

### Try It

Repo: [github.com/MdSaifurRahman/CupOps-AI](https://github.com/MdSaifurRahman/CupOps-AI)
Live demo: [Add Vercel URL after deployment]

Built for PromptWars Virtual — Smart Stadiums & Tournament Operations.
