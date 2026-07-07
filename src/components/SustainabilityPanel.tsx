import type { VenueTelemetry } from '../types/ops'

interface Props {
  venues: VenueTelemetry[]
}

export function SustainabilityPanel({ venues }: Props) {
  const sorted = [...venues].sort((a, b) => a.sustainabilityScore - b.sustainabilityScore)
  const atRisk = sorted.filter((v) => v.sustainabilityScore < 55)

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="rounded-lg border border-ops-border bg-ops-panel p-4">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-300">
          Sustainability Monitor
        </h2>
        <div className="mb-3 flex gap-4 font-mono text-sm">
          <Stat label="At risk" value={atRisk.length} warn={atRisk.length > 0} />
          <Stat
            label="Avg score"
            value={Math.round(venues.reduce((s, v) => s + v.sustainabilityScore, 0) / venues.length)}
          />
          <Stat
            label="Energy (MWh)"
            value={Math.round(venues.reduce((s, v) => s + v.energyUsageKwh, 0) / 1000)}
          />
        </div>
        <div className="max-h-40 space-y-2 overflow-y-auto">
          {sorted.slice(0, 6).map((v) => (
            <div key={v.id} className="flex items-center gap-2 text-xs">
              <span className="w-32 truncate text-slate-400">{v.name}</span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-700">
                <div
                  className={`h-full rounded-full ${
                    v.sustainabilityScore < 55
                      ? 'bg-ops-critical'
                      : v.sustainabilityScore < 70
                        ? 'bg-ops-elevated'
                        : 'bg-ops-normal'
                  }`}
                  style={{ width: `${v.sustainabilityScore}%` }}
                />
              </div>
              <span className="w-8 font-mono text-slate-300">{v.sustainabilityScore}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-lg border border-ops-border bg-ops-panel p-4">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-300">
          Accessibility Status
        </h2>
        <div className="mb-3 flex gap-4 font-mono text-sm">
          <Stat
            label="Active incidents"
            value={venues.reduce((s, v) => s + v.accessibilityAlerts, 0)}
            warn={venues.some((v) => v.accessibilityAlerts > 0)}
          />
          <Stat
            label="Max WC queue"
            value={`${Math.max(...venues.map((v) => v.wheelchairQueueMin))}m`}
            warn={Math.max(...venues.map((v) => v.wheelchairQueueMin)) >= 20}
          />
        </div>
        <div className="max-h-40 space-y-2 overflow-y-auto">
          {venues
            .filter((v) => v.accessibilityAlerts > 0 || v.wheelchairQueueMin >= 15)
            .sort((a, b) => b.wheelchairQueueMin - a.wheelchairQueueMin)
            .slice(0, 6)
            .map((v) => (
              <div
                key={v.id}
                className="flex items-center justify-between rounded border border-ops-elevated/30 bg-ops-elevated/5 px-2 py-1.5 text-xs"
              >
                <span className="text-slate-300">{v.name}</span>
                <span className="font-mono text-ops-elevated">
                  {v.accessibilityAlerts} alerts · {v.wheelchairQueueMin}m WC queue ·{' '}
                  {v.sensoryZoneCapacityPct}% sensory
                </span>
              </div>
            ))}
          {venues.filter((v) => v.accessibilityAlerts > 0 || v.wheelchairQueueMin >= 15).length === 0 && (
            <p className="py-4 text-center text-sm text-slate-500">All accessibility metrics nominal</p>
          )}
        </div>
      </div>
    </div>
  )
}

function Stat({ label, value, warn }: { label: string; value: string | number; warn?: boolean }) {
  return (
    <div>
      <p className="text-xs text-slate-500">{label}</p>
      <p className={warn ? 'text-ops-elevated' : 'text-white'}>{value}</p>
    </div>
  )
}
