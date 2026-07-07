export type Country = 'USA' | 'Mexico' | 'Canada'
export type VenueStatus = 'normal' | 'elevated' | 'critical'
export type AlertType = 'crowd' | 'transport' | 'accessibility' | 'security' | 'sustainability'
export type AlertSeverity = 'low' | 'medium' | 'high' | 'critical'

export interface VenueSeed {
  id: string
  name: string
  city: string
  country: Country
  capacity: number
}

export interface VenueTelemetry extends VenueSeed {
  crowdPct: number
  avgGateWaitMin: number
  transportLoadPct: number
  accessibilityAlerts: number
  wheelchairQueueMin: number
  sensoryZoneCapacityPct: number
  sustainabilityScore: number
  energyUsageKwh: number
  status: VenueStatus
}

export interface OpsAlert {
  id: string
  venueId: string
  venueName: string
  type: AlertType
  severity: AlertSeverity
  message: string
  timestamp: string
  triagePriority?: number
  suggestedAction?: string
}

export interface ActiveMatch {
  venueId: string
  venueName: string
  homeTeam: string
  awayTeam: string
  kickoff: string
  expectedAttendance: number
}

export interface TelemetrySnapshot {
  timestamp: string
  venues: VenueTelemetry[]
  alerts: OpsAlert[]
  activeMatches: ActiveMatch[]
}

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}
