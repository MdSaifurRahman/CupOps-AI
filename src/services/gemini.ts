import type { TelemetrySnapshot } from '../types/ops'
import { generateFallbackBrief } from './telemetry'

const OPS_BRIEF_SYSTEM = `You are CupOps AI, the FIFA World Cup 2026 tournament operations advisor.
You receive real-time telemetry for 16 venues across USA, Mexico, and Canada.
Respond with: (1) Executive Summary, (2) Risk Matrix with top 3 risks ranked by severity, (3) Action Items with owner and ETA, (4) Cross-venue impacts.
Ground every claim in the provided data. Never invent venue names or metrics not in context.
Use operational language suitable for FIFA LOC staff.
Format your response in markdown.`

const CHAT_SYSTEM = `You are CupOps AI, a decision-support assistant for FIFA World Cup 2026 tournament organizers.
Answer questions using ONLY the telemetry data provided. Cite specific venue names and metrics.
Be concise and actionable. If data is insufficient, say so.
Format responses in markdown.`

const TRIAGE_EXAMPLES = `Example triage:
Alert: "Gate C queue exceeding safe threshold" at MetLife Stadium, crowd 91%
Priority: 1 (Critical)
Action: Open overflow gates C2-C4; deploy 6 additional ushers; notify transport for post-match egress planning`

export async function generateOpsBrief(
  snapshot: TelemetrySnapshot,
  language: 'en' | 'es' = 'en'
): Promise<string> {
  try {
    const res = await fetch('/api/brief', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ snapshot, language, mode: 'brief' }),
    })

    if (!res.ok) throw new Error('API error')
    const data = await res.json()
    return data.content
  } catch {
    const fallback = generateFallbackBrief(snapshot)
    if (language === 'es') {
      return `*Informe generado sin conexión a Gemini — modo de respaldo*\n\n${fallback}`
    }
    return `*Fallback mode — Gemini API unavailable*\n\n${fallback}`
  }
}

export async function sendChatMessage(
  snapshot: TelemetrySnapshot,
  messages: { role: string; content: string }[]
): Promise<string> {
  try {
    const res = await fetch('/api/brief', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ snapshot, messages, mode: 'chat' }),
    })

    if (!res.ok) throw new Error('API error')
    const data = await res.json()
    return data.content
  } catch {
    const critical = snapshot.venues.filter((v) => v.status === 'critical')
    return `**Offline mode:** ${critical.length} venue(s) currently critical. Top concern: ${
      critical[0]?.name ?? 'none'
    } at ${critical[0]?.crowdPct ?? 0}% capacity. Connect Gemini API for detailed analysis.`
  }
}

export function buildBriefPrompt(snapshot: TelemetrySnapshot, language: 'en' | 'es'): string {
  const langNote = language === 'es' ? '\nRespond entirely in Spanish.' : ''
  return `${OPS_BRIEF_SYSTEM}${langNote}\n\n${TRIAGE_EXAMPLES}\n\nTelemetry snapshot:\n${JSON.stringify(snapshot, null, 2)}`
}

export function buildChatPrompt(
  snapshot: TelemetrySnapshot,
  messages: { role: string; content: string }[]
): string {
  const history = messages
    .map((m) => `${m.role.toUpperCase()}: ${m.content}`)
    .join('\n')
  return `${CHAT_SYSTEM}\n\nTelemetry snapshot:\n${JSON.stringify(snapshot, null, 2)}\n\nConversation:\n${history}`
}
