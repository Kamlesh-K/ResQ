"use client"

import { Siren, X } from "lucide-react"
import { Button } from "@/components/ui/button"

export interface AlertItem {
  ambulanceId: string
  driverName: string
  vehicleNumber: string
  signalName: string
  distance: number
}

interface ProximityAlertProps {
  alerts: AlertItem[]
  onDismiss: (ambulanceId: string, signalName: string) => void
}

export function ProximityAlert({ alerts, onDismiss }: ProximityAlertProps) {
  if (alerts.length === 0) return null

  return (
    <div className="absolute left-1/2 top-4 z-50 flex w-full max-w-lg -translate-x-1/2 flex-col gap-2 px-4">
      {alerts.map((alert) => (
        <div
          key={`${alert.ambulanceId}-${alert.signalName}`}
          className="animate-pulse-emergency flex items-center gap-3 rounded-lg border border-emergency/50 bg-emergency/20 p-3 shadow-lg shadow-emergency/10 backdrop-blur-sm"
          role="alert"
          aria-live="assertive"
        >
          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-emergency">
            <Siren className="size-5 text-emergency-foreground" />
          </div>
          <div className="flex flex-1 flex-col gap-0.5">
            <span className="text-sm font-bold text-emergency">
              PROXIMITY ALERT
            </span>
            <span className="text-xs text-foreground">
              <strong>{alert.vehicleNumber}</strong> ({alert.driverName}) is{" "}
              <strong>{alert.distance.toFixed(2)} km</strong> from{" "}
              <strong>{alert.signalName}</strong>
            </span>
          </div>
          <Button
            variant="ghost"
            size="icon-sm"
            className="shrink-0 text-muted-foreground hover:text-foreground"
            onClick={() => onDismiss(alert.ambulanceId, alert.signalName)}
            aria-label="Dismiss alert"
          >
            <X className="size-4" />
          </Button>
        </div>
      ))}
    </div>
  )
}
