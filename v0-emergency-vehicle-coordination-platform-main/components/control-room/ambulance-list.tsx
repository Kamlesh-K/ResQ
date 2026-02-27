"use client"

import { Ambulance, MapPin, Clock } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { formatDistanceToNow } from "date-fns"

export interface AmbulanceRecord {
  id: string
  driver_name: string
  vehicle_number: string
  latitude: number
  longitude: number
  is_active: boolean
  updated_at: string
}

interface AmbulanceListProps {
  ambulances: AmbulanceRecord[]
  nearSignalIds: Set<string>
  onSelect: (ambulance: AmbulanceRecord) => void
  onRemove: (ambulanceId: string) => void
}

export function AmbulanceList({
  ambulances,
  nearSignalIds,
  onSelect,
  onRemove,
}: AmbulanceListProps) {
  const active = ambulances.filter((a) => a.is_active)

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between px-1 pb-2">
        <h3 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          Active Ambulances
        </h3>
        <Badge variant="outline" className="text-xs">
          {active.length}
        </Badge>
      </div>
      {active.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-8 text-center">
          <Ambulance className="size-8 text-muted-foreground/40" />
          <p className="text-sm text-muted-foreground">
            No active ambulances
          </p>
          <p className="text-xs text-muted-foreground/60">
            Waiting for drivers to start sharing...
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {active.map((amb) => {
            const isNear = nearSignalIds.has(amb.id)
            return (
              <div
                key={amb.id}
                role="button"
                tabIndex={0}
                onClick={() => onSelect(amb)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault()
                    onSelect(amb)
                  }
                }}
                className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 text-left transition-colors hover:bg-secondary/50 ${isNear
                  ? "border-emergency/50 bg-emergency/5"
                  : "border-border"
                  }`}
              >
                <div
                  className={`mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full ${isNear ? "bg-emergency/20" : "bg-success/20"
                    }`}
                >
                  <Ambulance
                    className={`size-4 ${isNear ? "text-emergency" : "text-success"}`}
                  />
                </div>
                <div className="flex flex-1 flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-foreground">
                      {amb.vehicle_number}
                    </span>
                    {isNear && (
                      <Badge className="bg-emergency text-emergency-foreground text-[10px] px-1.5 py-0">
                        NEAR SIGNAL
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">
                      {amb.driver_name}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        onRemove(amb.id)
                      }}
                      className="text-[10px] text-destructive hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground/70">
                    <span className="flex items-center gap-1">
                      <MapPin className="size-3" />
                      {amb.latitude.toFixed(4)}, {amb.longitude.toFixed(4)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="size-3" />
                      {formatDistanceToNow(new Date(amb.updated_at), {
                        addSuffix: true,
                      })}
                    </span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
