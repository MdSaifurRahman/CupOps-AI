import type { VercelRequest, VercelResponse } from '@vercel/node'
import { GoogleGenerativeAI } from '@google/generative-ai'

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

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    return res.status(500).json({ error: 'GEMINI_API_KEY not configured' })
  }

  const { snapshot, messages, language = 'en', mode = 'brief' } = req.body

  if (!snapshot) {
    return res.status(400).json({ error: 'snapshot required' })
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey)
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' })

    let prompt: string

    if (mode === 'chat' && messages) {
      const history = messages
        .map((m: { role: string; content: string }) => `${m.role.toUpperCase()}: ${m.content}`)
        .join('\n')
      prompt = `${CHAT_SYSTEM}\n\nTelemetry snapshot:\n${JSON.stringify(snapshot, null, 2)}\n\nConversation:\n${history}`
    } else {
      const langNote = language === 'es' ? '\nRespond entirely in Spanish.' : ''
      prompt = `${OPS_BRIEF_SYSTEM}${langNote}\n\n${TRIAGE_EXAMPLES}\n\nTelemetry snapshot:\n${JSON.stringify(snapshot, null, 2)}`
    }

    const result = await model.generateContent(prompt)
    const content = result.response.text()

    return res.status(200).json({ content })
  } catch (err) {
    console.error('Gemini error:', err)
    return res.status(500).json({ error: 'Failed to generate response' })
  }
}
