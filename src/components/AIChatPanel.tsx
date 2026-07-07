import { useRef, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import type { ChatMessage, TelemetrySnapshot } from '../types/ops'
import { sendChatMessage } from '../services/gemini'

const SUGGESTIONS = [
  'Which venues need transport reinforcement in the next 2 hours?',
  'What are the top 3 critical risks right now?',
  'Which accessibility incidents need immediate response?',
  'Summarize sustainability concerns across all venues.',
]

interface Props {
  getSnapshot: () => TelemetrySnapshot
}

export function AIChatPanel({ getSnapshot }: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  async function handleSend(text: string) {
    if (!text.trim() || loading) return

    const userMsg: ChatMessage = { role: 'user', content: text.trim() }
    const updated = [...messages, userMsg]
    setMessages(updated)
    setInput('')
    setLoading(true)

    const reply = await sendChatMessage(getSnapshot(), updated)
    setMessages((prev) => [...prev, { role: 'assistant', content: reply }])
    setLoading(false)
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
  }

  return (
    <div className="flex h-full flex-col rounded-lg border border-ops-border bg-ops-panel p-4">
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-300">
        Decision Support Chat
      </h2>

      <div className="mb-2 flex flex-wrap gap-1">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            onClick={() => handleSend(s)}
            disabled={loading}
            className="rounded-full border border-ops-border px-2 py-0.5 text-xs text-slate-400 hover:border-ops-accent hover:text-ops-accent disabled:opacity-50"
          >
            {s.length > 45 ? s.slice(0, 45) + '…' : s}
          </button>
        ))}
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto rounded border border-ops-border bg-ops-bg p-3">
        {messages.length === 0 && (
          <p className="py-8 text-center text-sm text-slate-500">
            Ask operational questions grounded in live telemetry
          </p>
        )}
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`rounded px-3 py-2 text-sm ${
              msg.role === 'user'
                ? 'ml-8 bg-ops-accent/20 text-slate-100'
                : 'mr-4 bg-slate-800 text-slate-200'
            }`}
          >
            {msg.role === 'assistant' ? (
              <div className="prose prose-invert prose-sm max-w-none">
                <ReactMarkdown>{msg.content}</ReactMarkdown>
              </div>
            ) : (
              msg.content
            )}
          </div>
        ))}
        {loading && (
          <p className="text-sm text-slate-500 animate-pulse">CupOps AI is analyzing…</p>
        )}
        <div ref={bottomRef} />
      </div>

      <form
        className="mt-3 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          handleSend(input)
        }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about venues, transport, crowd…"
          className="flex-1 rounded border border-ops-border bg-ops-bg px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-ops-accent focus:outline-none"
          disabled={loading}
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="rounded bg-ops-accent px-4 py-2 text-sm font-semibold text-ops-bg hover:bg-sky-300 disabled:opacity-50"
        >
          Send
        </button>
      </form>
    </div>
  )
}
