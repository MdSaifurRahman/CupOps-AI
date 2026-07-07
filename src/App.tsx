import { useEffect, useState } from 'react'
import { useSimulatedTelemetry } from './hooks/useSimulatedTelemetry'
import { VenueGrid } from './components/VenueGrid'
import { AlertFeed } from './components/AlertFeed'
import { OpsBriefPanel } from './components/OpsBriefPanel'
import { AIChatPanel } from './components/AIChatPanel'
import { SustainabilityPanel } from './components/SustainabilityPanel'

function LiveClock() {
  const [time, setTime] = useState(new Date())

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  return (
    <span className="font-mono text-sm text-slate-400">
      {time.toUTCString().replace('GMT', 'UTC')}
    </span>
  )
}

export default function App() {
  const {
    venues,
    alerts,
    activeMatches,
    selectedVenueId,
    setSelectedVenueId,
    getSnapshot,
    stats,
    loading,
  } = useSimulatedTelemetry()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ops-bg">
        <p className="animate-pulse font-mono text-ops-accent">Initializing CupOps AI…</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-ops-bg text-white">
      <header className="border-b border-ops-border bg-ops-panel px-4 py-3">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-ops-accent/20">
              <span className="text-lg">⚽</span>
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight">
                CupOps <span className="text-ops-accent">AI</span>
              </h1>
              <p className="text-xs text-slate-400">FIFA World Cup 2026 — Tournament Operations Command</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex gap-3 font-mono text-xs">
              <StatusPill label="Critical" count={stats.critical} color="critical" />
              <StatusPill label="Elevated" count={stats.elevated} color="elevated" />
              <StatusPill label="Normal" count={stats.normal} color="normal" />
              <StatusPill label="Alerts" count={stats.totalAlerts} color="accent" />
            </div>
            <LiveClock />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1600px] space-y-4 p-4">
        {activeMatches.length > 0 && (
          <div className="flex flex-wrap gap-3 rounded-lg border border-ops-border bg-ops-panel px-4 py-2">
            <span className="text-xs font-semibold uppercase text-slate-500">Live Matches</span>
            {activeMatches.map((m) => (
              <span key={m.venueId} className="font-mono text-xs text-slate-300">
                {m.homeTeam} vs {m.awayTeam} @ {m.venueName} —{' '}
                {new Date(m.kickoff).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} UTC
              </span>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <div className="space-y-4 xl:col-span-2">
            <VenueGrid
              venues={venues}
              selectedVenueId={selectedVenueId}
              onSelect={setSelectedVenueId}
            />
            <AlertFeed alerts={alerts} selectedVenueId={selectedVenueId} />
            <SustainabilityPanel venues={venues} />
          </div>

          <div className="grid grid-rows-2 gap-4 xl:col-span-1" style={{ minHeight: '700px' }}>
            <OpsBriefPanel getSnapshot={getSnapshot} />
            <AIChatPanel getSnapshot={getSnapshot} />
          </div>
        </div>
      </main>

      <footer className="border-t border-ops-border px-4 py-2 text-center text-xs text-slate-600">
        CupOps AI · PromptWars Virtual · FIFA World Cup 2026 Smart Stadium Operations
      </footer>
    </div>
  )
}

function StatusPill({
  label,
  count,
  color,
}: {
  label: string
  count: number
  color: 'critical' | 'elevated' | 'normal' | 'accent'
}) {
  const colors = {
    critical: 'text-ops-critical',
    elevated: 'text-ops-elevated',
    normal: 'text-ops-normal',
    accent: 'text-ops-accent',
  }
  return (
    <span className={colors[color]}>
      {label}: <strong>{count}</strong>
    </span>
  )
}
