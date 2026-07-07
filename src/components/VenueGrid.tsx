import type { VenueTelemetry } from '../types/ops'

const STATUS_STYLES = {
  normal: 'border-ops-normal/50 bg-ops-normal/10',
  elevated: 'border-ops-elevated/50 bg-ops-elevated/10',
  critical: 'border-ops-critical/50 bg-ops-critical/10',
}

const STATUS_DOT = {
  normal: 'bg-ops-normal',
  elevated: 'bg-ops-elevated',
  critical: 'bg-ops-critical animate-pulse',
}

interface Props {
  venues: VenueTelemetry[]
  selectedVenueId: string | null
  onSelect: (id: string | null) => void
}

export function VenueGrid({ venues, selectedVenueId, onSelect }: Props) {
  return (
    <div className="rounded-lg border border-ops-border bg-ops-panel p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300">
          Venue Status — 16 Host Stadiums
        </h2>
        {selectedVenueId && (
          <button
            onClick={() => onSelect(null)}
            className="text-xs text-ops-accent hover:underline"
          >
            Clear filter
          </button>
        )}
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {venues.map((venue) => (
          <button
            key={venue.id}
            onClick={() => onSelect(selectedVenueId === venue.id ? null : venue.id)}
            className={`rounded-lg border p-3 text-left transition-all hover:scale-[1.02] ${
              STATUS_STYLES[venue.status]
            } ${selectedVenueId === venue.id ? 'ring-2 ring-ops-accent' : ''}`}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-white">{venue.name}</p>
                <p className="text-xs text-slate-400">
                  {venue.city} · {venue.country}
                </p>
              </div>
              <span className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${STATUS_DOT[venue.status]}`} />
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 font-mono text-xs">
              <Metric label="Crowd" value={`${venue.crowdPct}%`} warn={venue.crowdPct >= 85} />
              <Metric label="Gate wait" value={`${venue.avgGateWaitMin}m`} warn={venue.avgGateWaitMin >= 15} />
              <Metric label="Transport" value={`${venue.transportLoadPct}%`} warn={venue.transportLoadPct >= 80} />
              <Metric label="A11y alerts" value={String(venue.accessibilityAlerts)} warn={venue.accessibilityAlerts > 0} />
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-700">
              <div
                className={`h-full rounded-full transition-all ${
                  venue.crowdPct >= 90 ? 'bg-ops-critical' : venue.crowdPct >= 80 ? 'bg-ops-elevated' : 'bg-ops-normal'
                }`}
                style={{ width: `${venue.crowdPct}%` }}
              />
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}

function Metric({ label, value, warn }: { label: string; value: string; warn: boolean }) {
  return (
    <div>
      <span className="text-slate-500">{label}</span>
      <p className={warn ? 'text-ops-elevated' : 'text-slate-200'}>{value}</p>
    </div>
  )
}
