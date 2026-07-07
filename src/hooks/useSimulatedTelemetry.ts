import { useCallback, useEffect, useState } from 'react'
import type { ActiveMatch, OpsAlert, TelemetrySnapshot, VenueSeed, VenueTelemetry } from '../types/ops'
import {
  createInitialTelemetry,
  getActiveMatches,
  maybeGenerateAlert,
  tickTelemetry,
} from '../services/telemetry'

const MAX_ALERTS = 50
const TICK_MS = 5000

export function useSimulatedTelemetry() {
  const [venues, setVenues] = useState<VenueTelemetry[]>([])
  const [alerts, setAlerts] = useState<OpsAlert[]>([])
  const [activeMatches, setActiveMatches] = useState<ActiveMatch[]>([])
  const [selectedVenueId, setSelectedVenueId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/venues.json')
      .then((res) => res.json())
      .then((seeds: VenueSeed[]) => {
        setVenues(createInitialTelemetry(seeds))
        setActiveMatches(getActiveMatches(seeds))
        setLoading(false)
      })
  }, [])

  useEffect(() => {
    if (loading || venues.length === 0) return

    const interval = setInterval(() => {
      setVenues((prev) => {
        const next = tickTelemetry(prev)
        const newAlerts: OpsAlert[] = []
        next.forEach((venue) => {
          const alert = maybeGenerateAlert(venue)
          if (alert) newAlerts.push(alert)
        })
        if (newAlerts.length > 0) {
          setAlerts((prevAlerts) =>
            [...newAlerts, ...prevAlerts].slice(0, MAX_ALERTS)
          )
        }
        return next
      })
    }, TICK_MS)

    return () => clearInterval(interval)
  }, [loading, venues.length])

  const getSnapshot = useCallback((): TelemetrySnapshot => {
    const filteredAlerts = selectedVenueId
      ? alerts.filter((a) => a.venueId === selectedVenueId)
      : alerts

    return {
      timestamp: new Date().toISOString(),
      venues,
      alerts: filteredAlerts.slice(0, 20),
      activeMatches,
    }
  }, [venues, alerts, activeMatches, selectedVenueId])

  const selectedVenue = venues.find((v) => v.id === selectedVenueId) ?? null

  const stats = {
    critical: venues.filter((v) => v.status === 'critical').length,
    elevated: venues.filter((v) => v.status === 'elevated').length,
    normal: venues.filter((v) => v.status === 'normal').length,
    totalAlerts: alerts.length,
  }

  return {
    venues,
    alerts,
    activeMatches,
    selectedVenueId,
    setSelectedVenueId,
    selectedVenue,
    getSnapshot,
    stats,
    loading,
  }
}
