import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import type { TelemetrySnapshot } from '../types/ops'
import { generateOpsBrief } from '../services/gemini'

interface Props {
  getSnapshot: () => TelemetrySnapshot
}

export function OpsBriefPanel({ getSnapshot }: Props) {
  const [brief, setBrief] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [language, setLanguage] = useState<'en' | 'es'>('en')
  const [lastGenerated, setLastGenerated] = useState<Date | null>(null)

  async function handleGenerate(lang: 'en' | 'es' = language) {
    setLoading(true)
    setLanguage(lang)
    const content = await generateOpsBrief(getSnapshot(), lang)
    setBrief(content)
    setLastGenerated(new Date())
    setLoading(false)
  }

  return (
    <div className="flex h-full flex-col rounded-lg border border-ops-border bg-ops-panel p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300">
          AI Situation Brief
        </h2>
        <div className="flex gap-2">
          <button
            onClick={() => handleGenerate('en')}
            disabled={loading}
            className="rounded bg-ops-accent px-3 py-1 text-xs font-semibold text-ops-bg hover:bg-sky-300 disabled:opacity-50"
          >
            {loading ? 'Generating…' : 'Generate Brief'}
          </button>
          <button
            onClick={() => handleGenerate('es')}
            disabled={loading}
            className="rounded border border-ops-border px-3 py-1 text-xs text-slate-300 hover:bg-slate-700 disabled:opacity-50"
            title="Export in Spanish"
          >
            ES
          </button>
        </div>
      </div>
      {lastGenerated && (
        <p className="mb-2 font-mono text-xs text-slate-500">
          Last generated: {lastGenerated.toLocaleTimeString()} ({language.toUpperCase()})
        </p>
      )}
      <div className="flex-1 overflow-y-auto rounded border border-ops-border bg-ops-bg p-3">
        {brief ? (
          <div className="prose prose-invert prose-sm max-w-none">
            <ReactMarkdown>{brief}</ReactMarkdown>
          </div>
        ) : (
          <p className="py-12 text-center text-sm text-slate-500">
            Click &quot;Generate Brief&quot; for an AI-powered operations summary
          </p>
        )}
      </div>
    </div>
  )
}
