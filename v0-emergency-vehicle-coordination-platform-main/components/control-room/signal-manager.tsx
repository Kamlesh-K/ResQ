"use client"

import { TrafficCone, Plus, Trash2, MousePointerClick } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

export interface TrafficSignal {
  id: string
  name: string
  latitude: number
  longitude: number
}

interface SignalManagerProps {
  signals: TrafficSignal[]
  isPlacingSignal: boolean
  onTogglePlacing: () => void
  onDelete: (id: string) => void
}

export function SignalManager({
  signals,
  isPlacingSignal,
  onTogglePlacing,
  onDelete,
}: SignalManagerProps) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between px-1 pb-2">
        <h3 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          Traffic Signals
        </h3>
        <Badge variant="outline" className="text-xs">
          {signals.length}
        </Badge>
      </div>

      <Button
        onClick={onTogglePlacing}
        variant={isPlacingSignal ? "destructive" : "secondary"}
        size="sm"
        className="w-full"
      >
        {isPlacingSignal ? (
          <>
            <MousePointerClick className="size-4" />
            Click map to place signal...
          </>
        ) : (
          <>
            <Plus className="size-4" />
            Add Traffic Signal
          </>
        )}
      </Button>

      {isPlacingSignal && (
        <p className="mt-1 rounded-md bg-warning/10 p-2 text-xs text-warning">
          Click anywhere on the map to place a traffic signal. You will be
          prompted to name it.
        </p>
      )}

      {signals.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-6 text-center">
          <TrafficCone className="size-6 text-muted-foreground/40" />
          <p className="text-xs text-muted-foreground">
            No traffic signals added
          </p>
        </div>
      ) : (
        <div className="mt-2 flex flex-col gap-1.5">
          {signals.map((signal) => (
            <div
              key={signal.id}
              className="flex items-center gap-2 rounded-md border border-border p-2"
            >
              <TrafficCone className="size-4 shrink-0 text-warning" />
              <div className="flex flex-1 flex-col">
                <span className="text-xs font-medium text-foreground">
                  {signal.name}
                </span>
                <span className="font-mono text-[10px] text-muted-foreground">
                  {signal.latitude.toFixed(4)}, {signal.longitude.toFixed(4)}
                </span>
              </div>
              <Button
                variant="ghost"
                size="icon-sm"
                className="shrink-0 text-muted-foreground hover:text-emergency"
                onClick={() => onDelete(signal.id)}
                aria-label={`Delete signal ${signal.name}`}
              >
                <Trash2 className="size-3.5" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
