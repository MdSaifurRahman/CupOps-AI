import type { OpsAlert } from '../types/ops'

const SEVERITY_STYLES = {
  low: 'text-slate-400 border-slate-600',
  medium: 'text-ops-accent border-ops-accent/40',
  high: 'text-ops-elevated border-ops-elevated/40',
  critical: 'text-ops-critical border-ops-critical/40 bg-ops-critical/5',
}

const TYPE_ICONS: Record<OpsAlert['type'], string> = {
  crowd: '👥',
  transport: '🚌',
  accessibility: '♿',
  security: '🛡️',
  sustainability: '🌱',
}

interface Props {
  alerts: OpsAlert[]
  selectedVenueId: string | null
}

export function AlertFeed({ alerts, selectedVenueId }: Props) {
  const filtered = selectedVenueId
    ? alerts.filter((a) => a.venueId === selectedVenueId)
    : alerts

  const sorted = [...filtered].sort(
    (a, b) => (a.triagePriority ?? 5) - (b.triagePriority ?? 5)
  )

  return (
    <div className="rounded-lg border border-ops-border bg-ops-panel p-4">
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-300">
        Live Alert Feed
        <span className="ml-2 font-mono text-ops-accent">{sorted.length}</span>
      </h2>
      <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
        {sorted.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">No active alerts</p>
        ) : (
          sorted.map((alert) => (
            <div
              key={alert.id}
              className={`rounded border px-3 py-2 ${SEVERITY_STYLES[alert.severity]}`}
            >
              <div className="flex items-center gap-2 text-xs">
                <span>{TYPE_ICONS[alert.type]}</span>
                <span className="font-semibold uppercase">{alert.severity}</span>
                <span className="text-slate-500">·</span>
                <span className="text-slate-400">{alert.venueName}</span>
                <span className="ml-auto font-mono text-slate-600">
                  {new Date(alert.timestamp).toLocaleTimeString()}
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-200">{alert.message}</p>
              {alert.suggestedAction && (
                <p className="mt-1 text-xs text-slate-500">
                  → {alert.suggestedAction}
                </p>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}
