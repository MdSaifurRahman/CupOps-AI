import type {
  ActiveMatch,
  AlertSeverity,
  AlertType,
  OpsAlert,
  VenueSeed,
  VenueStatus,
  VenueTelemetry,
} from '../types/ops'

const ALERT_TEMPLATES: Record<AlertType, string[]> = {
  crowd: [
    'Section {s} approaching 95% capacity',
    'Concourse B density spike detected',
    'Gate {g} queue exceeding safe threshold',
  ],
  transport: [
    'Shuttle route {r} delay exceeding 25 min',
    'Metro station overflow at {station}',
    'Ride-share pickup zone at 140% capacity',
  ],
  accessibility: [
    'Elevator bank C offline — wheelchair reroute needed',
    'Sensory-friendly zone at {pct}% capacity',
    'Accessible seating queue wait at {min} min',
  ],
  security: [
    'Perimeter scan anomaly at Gate {g}',
    'Credential verification backlog detected',
    'Incident report filed — medical standby requested',
  ],
  sustainability: [
    'Energy usage 18% above match-day baseline',
    'Waste diversion rate dropped below 60%',
    'Water refill stations running low at Concourse A',
  ],
}

const MATCHES: Omit<ActiveMatch, 'venueName'>[] = [
  { venueId: 'metlife', homeTeam: 'USA', awayTeam: 'Brazil', kickoff: '2026-07-08T20:00:00Z', expectedAttendance: 78000 },
  { venueId: 'sofi', homeTeam: 'Mexico', awayTeam: 'Germany', kickoff: '2026-07-08T21:00:00Z', expectedAttendance: 68000 },
  { venueId: 'azteca', homeTeam: 'Argentina', awayTeam: 'France', kickoff: '2026-07-08T23:00:00Z', expectedAttendance: 85000 },
  { venueId: 'bmo', homeTeam: 'Canada', awayTeam: 'Spain', kickoff: '2026-07-08T22:30:00Z', expectedAttendance: 42000 },
]

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

function randomWalk(current: number, delta: number, min: number, max: number): number {
  const change = (Math.random() - 0.5) * delta
  return clamp(Math.round(current + change), min, max)
}

function deriveStatus(crowdPct: number, gateWait: number, transportLoad: number): VenueStatus {
  if (crowdPct >= 90 || gateWait >= 25 || transportLoad >= 95) return 'critical'
  if (crowdPct >= 80 || gateWait >= 15 || transportLoad >= 80) return 'elevated'
  return 'normal'
}

function severityFromMetrics(crowdPct: number, gateWait: number): AlertSeverity {
  if (crowdPct >= 92 || gateWait >= 30) return 'critical'
  if (crowdPct >= 85 || gateWait >= 20) return 'high'
  if (crowdPct >= 75 || gateWait >= 12) return 'medium'
  return 'low'
}

function pickAlertType(venue: VenueTelemetry): AlertType {
  const types: AlertType[] = ['crowd', 'transport', 'accessibility', 'security', 'sustainability']
  if (venue.crowdPct >= 85) return 'crowd'
  if (venue.transportLoadPct >= 85) return 'transport'
  if (venue.accessibilityAlerts > 0) return 'accessibility'
  if (venue.sustainabilityScore < 50) return 'sustainability'
  return types[Math.floor(Math.random() * types.length)]
}

function formatTemplate(template: string, venue: VenueTelemetry): string {
  return template
    .replace('{s}', String(Math.floor(Math.random() * 40) + 100))
    .replace('{g}', String.fromCharCode(65 + Math.floor(Math.random() * 6)))
    .replace('{r}', String(Math.floor(Math.random() * 8) + 1))
    .replace('{station}', venue.city.split(',')[0])
    .replace('{pct}', String(venue.sensoryZoneCapacityPct))
    .replace('{min}', String(venue.wheelchairQueueMin))
}

export function createInitialTelemetry(seeds: VenueSeed[]): VenueTelemetry[] {
  return seeds.map((seed) => {
    const crowdPct = Math.floor(Math.random() * 30) + 55
    const avgGateWaitMin = Math.floor(Math.random() * 12) + 3
    const transportLoadPct = Math.floor(Math.random() * 35) + 45
    return {
      ...seed,
      crowdPct,
      avgGateWaitMin,
      transportLoadPct,
      accessibilityAlerts: Math.random() > 0.7 ? Math.floor(Math.random() * 3) + 1 : 0,
      wheelchairQueueMin: Math.floor(Math.random() * 15) + 2,
      sensoryZoneCapacityPct: Math.floor(Math.random() * 40) + 40,
      sustainabilityScore: Math.floor(Math.random() * 30) + 60,
      energyUsageKwh: Math.floor(Math.random() * 5000) + 8000,
      status: deriveStatus(crowdPct, avgGateWaitMin, transportLoadPct),
    }
  })
}

export function tickTelemetry(venues: VenueTelemetry[]): VenueTelemetry[] {
  return venues.map((venue) => {
    const isMatchVenue = MATCHES.some((m) => m.venueId === venue.id)
    const delta = isMatchVenue ? 4 : 2

    const crowdPct = randomWalk(venue.crowdPct, delta, 40, 98)
    const avgGateWaitMin = randomWalk(venue.avgGateWaitMin, 3, 1, 40)
    const transportLoadPct = randomWalk(venue.transportLoadPct, delta, 30, 100)
    const accessibilityAlerts =
      venue.accessibilityAlerts > 0 && Math.random() > 0.3
        ? venue.accessibilityAlerts
        : Math.random() > 0.92
          ? 1
          : 0

    return {
      ...venue,
      crowdPct,
      avgGateWaitMin,
      transportLoadPct,
      accessibilityAlerts,
      wheelchairQueueMin: randomWalk(venue.wheelchairQueueMin, 4, 1, 35),
      sensoryZoneCapacityPct: randomWalk(venue.sensoryZoneCapacityPct, 5, 20, 100),
      sustainabilityScore: randomWalk(venue.sustainabilityScore, 3, 30, 100),
      energyUsageKwh: randomWalk(venue.energyUsageKwh, 500, 5000, 20000),
      status: deriveStatus(crowdPct, avgGateWaitMin, transportLoadPct),
    }
  })
}

let alertCounter = 0

export function maybeGenerateAlert(venue: VenueTelemetry): OpsAlert | null {
  const chance = venue.status === 'critical' ? 0.35 : venue.status === 'elevated' ? 0.15 : 0.05
  if (Math.random() > chance) return null

  const type = pickAlertType(venue)
  const templates = ALERT_TEMPLATES[type]
  const template = templates[Math.floor(Math.random() * templates.length)]
  const severity = severityFromMetrics(venue.crowdPct, venue.avgGateWaitMin)

  alertCounter += 1
  return {
    id: `alert-${alertCounter}`,
    venueId: venue.id,
    venueName: venue.name,
    type,
    severity,
    message: formatTemplate(template, venue),
    timestamp: new Date().toISOString(),
    triagePriority: severity === 'critical' ? 1 : severity === 'high' ? 2 : severity === 'medium' ? 3 : 4,
    suggestedAction: suggestAction(type, venue),
  }
}

function suggestAction(type: AlertType, venue: VenueTelemetry): string {
  const actions: Record<AlertType, string> = {
    crowd: `Deploy additional ushers at ${venue.name}; open overflow gates`,
    transport: `Activate supplemental shuttles for ${venue.city}; coordinate with local transit`,
    accessibility: `Dispatch accessibility team; redirect to alternate elevator bank`,
    security: `Increase perimeter patrol; notify venue security lead`,
    sustainability: `Reduce non-essential lighting in concourses; activate waste diversion crew`,
  }
  return actions[type]
}

export function getActiveMatches(venues: VenueSeed[]): ActiveMatch[] {
  return MATCHES.map((match) => ({
    ...match,
    venueName: venues.find((v) => v.id === match.venueId)?.name ?? match.venueId,
  }))
}

export function generateFallbackBrief(snapshot: TelemetrySnapshot): string {
  const critical = snapshot.venues.filter((v) => v.status === 'critical')
  const elevated = snapshot.venues.filter((v) => v.status === 'elevated')
  const topAlerts = [...snapshot.alerts]
    .sort((a, b) => (a.triagePriority ?? 5) - (b.triagePriority ?? 5))
    .slice(0, 3)

  return `## Executive Summary
${critical.length} venue(s) in critical status, ${elevated.length} elevated. Monitoring ${snapshot.activeMatches.length} active matches across USA, Mexico, and Canada.

## Risk Matrix
${topAlerts.map((a, i) => `${i + 1}. **${a.venueName}** — ${a.message} (${a.severity})`).join('\n')}

## Action Items
${topAlerts.map((a) => `- **${a.type}** @ ${a.venueName}: ${a.suggestedAction}`).join('\n')}

## Cross-Venue Impacts
${critical.length > 1 ? 'Multiple critical venues may strain regional transport networks. Coordinate inter-city shuttle capacity.' : 'No significant cross-venue spillover detected at this time.'}`
}
