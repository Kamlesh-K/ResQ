"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import {
  APIProvider,
  Map,
  AdvancedMarker,
  useMap,
  Pin,
} from "@vis.gl/react-google-maps"
import {
  ArrowLeft,
  PanelLeftClose,
  PanelLeftOpen,
  Radio,
  Siren,
} from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { createClient } from "@/lib/supabase/client"
import { haversineDistance } from "@/lib/utils"
import {
  AmbulanceList,
  type AmbulanceRecord,
} from "@/components/control-room/ambulance-list"
import {
  SignalManager,
  type TrafficSignal,
} from "@/components/control-room/signal-manager"
import {
  ProximityAlert,
  type AlertItem,
} from "@/components/control-room/proximity-alert"
import { LiveTrackerPanel } from "@/components/control-room/live-tracker-panel"

const PROXIMITY_THRESHOLD_KM = 1.5
const DEFAULT_CENTER = { lat: 20.5937, lng: 78.9629 } // Center of India
const DEFAULT_ZOOM = 5

function MapEventHandler({
  isPlacingSignal,
  onMapClick,
}: {
  isPlacingSignal: boolean
  onMapClick: (lat: number, lng: number) => void
}) {
  const map = useMap()

  useEffect(() => {
    if (!map || !isPlacingSignal) return

    const listener = map.addListener(
      "click",
      (e: google.maps.MapMouseEvent) => {
        if (e.latLng) {
          onMapClick(e.latLng.lat(), e.latLng.lng())
        }
      }
    )
    return () => {
      google.maps.event.removeListener(listener)
    }
  }, [map, isPlacingSignal, onMapClick])

  return null
}

export function TrackingMap() {
  const [ambulances, setAmbulances] = useState<AmbulanceRecord[]>([])
  const [signals, setSignals] = useState<TrafficSignal[]>([])
  const [isPlacingSignal, setIsPlacingSignal] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [dismissedAlerts, setDismissedAlerts] = useState<Set<string>>(
    new Set()
  )
  const [mapCenter, setMapCenter] = useState(DEFAULT_CENTER)
  const [mapZoom, setMapZoom] = useState(DEFAULT_ZOOM)

  // Track selected ambulance for live tracking panel
  const [selectedAmbulanceId, setSelectedAmbulanceId] = useState<string | null>(null)

  const supabase = useRef(createClient())
  const alertSoundPlayed = useRef<Set<string>>(new Set())

  // Load initial data
  useEffect(() => {
    async function loadData() {
      const [ambResult, sigResult] = await Promise.all([
        supabase.current
          .from("ambulances")
          .select("*")
          .eq("is_active", true),
        supabase.current.from("traffic_signals").select("*"),
      ])
      if (ambResult.data) setAmbulances(ambResult.data)
      if (sigResult.data) setSignals(sigResult.data)
    }
    loadData()
  }, [])

  // Subscribe to real-time ambulance updates
  useEffect(() => {
    const channel = supabase.current
      .channel("ambulance-tracking")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "ambulances" },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const newAmb = payload.new as AmbulanceRecord
            setAmbulances((prev) => {
              const exists = prev.find((a) => a.id === newAmb.id)
              if (exists) return prev
              return [...prev, newAmb]
            })
            toast.info(
              `New ambulance: ${newAmb.vehicle_number} (${newAmb.driver_name})`
            )
          } else if (payload.eventType === "UPDATE") {
            const updated = payload.new as AmbulanceRecord
            setAmbulances((prev) =>
              prev.map((a) => (a.id === updated.id ? updated : a))
            )
          } else if (payload.eventType === "DELETE") {
            const deleted = payload.old as { id: string }
            setAmbulances((prev) => prev.filter((a) => a.id !== deleted.id))
          }
        }
      )
      .subscribe()

    return () => {
      supabase.current.removeChannel(channel)
    }
  }, [])

  // Subscribe to real-time signal changes
  useEffect(() => {
    const channel = supabase.current
      .channel("signal-tracking")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "traffic_signals" },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const newSig = payload.new as TrafficSignal
            setSignals((prev) => [...prev, newSig])
          } else if (payload.eventType === "DELETE") {
            const deleted = payload.old as { id: string }
            setSignals((prev) => prev.filter((s) => s.id !== deleted.id))
          }
        }
      )
      .subscribe()

    return () => {
      supabase.current.removeChannel(channel)
    }
  }, [])

  // Calculate proximity alerts
  const alerts = useMemo<AlertItem[]>(() => {
    const result: AlertItem[] = []
    const activeAmbs = ambulances.filter((a) => a.is_active)

    for (const amb of activeAmbs) {
      for (const sig of signals) {
        const dist = haversineDistance(
          amb.latitude,
          amb.longitude,
          sig.latitude,
          sig.longitude
        )
        if (dist <= PROXIMITY_THRESHOLD_KM) {
          const key = `${amb.id}-${sig.name}`
          if (!dismissedAlerts.has(key)) {
            result.push({
              ambulanceId: amb.id,
              driverName: amb.driver_name,
              vehicleNumber: amb.vehicle_number,
              signalName: sig.name,
              distance: dist,
            })
          }
        }
      }
    }
    return result
  }, [ambulances, signals, dismissedAlerts])

  // Play sound on new alerts
  useEffect(() => {
    for (const alert of alerts) {
      const key = `${alert.ambulanceId}-${alert.signalName}`
      if (!alertSoundPlayed.current.has(key)) {
        alertSoundPlayed.current.add(key)
        toast.warning(
          `${alert.vehicleNumber} approaching ${alert.signalName} (${alert.distance.toFixed(2)} km)`,
          { duration: 6000 }
        )
      }
    }
  }, [alerts])

  // IDs of ambulances near signals
  const nearSignalIds = useMemo(() => {
    const ids = new Set<string>()
    alerts.forEach((a) => ids.add(a.ambulanceId))
    return ids
  }, [alerts])

  const handleMapClick = useCallback(
    async (lat: number, lng: number) => {
      if (!isPlacingSignal) return
      const name = prompt("Enter a name for this traffic signal:")
      if (!name) return

      const { error } = await supabase.current
        .from("traffic_signals")
        .insert({ name, latitude: lat, longitude: lng })

      if (error) {
        toast.error("Failed to add signal")
        return
      }
      setIsPlacingSignal(false)
      toast.success(`Signal "${name}" added`)
    },
    [isPlacingSignal]
  )

  const handleDeleteSignal = async (id: string) => {
    const { error } = await supabase.current
      .from("traffic_signals")
      .delete()
      .eq("id", id)
    if (error) {
      toast.error("Failed to delete signal")
    } else {
      toast.success("Signal removed")
    }
  }

  const handleSelectAmbulance = (amb: AmbulanceRecord) => {
    setMapCenter({ lat: amb.latitude, lng: amb.longitude })
    setMapZoom(15)
    // Select this ambulance for live tracking
    setSelectedAmbulanceId(amb.id === selectedAmbulanceId ? null : amb.id)
  }

  const handleRemoveAmbulance = async (id: string) => {
    // We mark the ambulance as inactive to remove it from the list in Control Room Mode.
    // By convention, inactive ambulances act as hidden/finished trips.
    const { error } = await supabase.current
      .from("ambulances")
      .update({ is_active: false })
      .eq("id", id)

    if (error) {
      toast.error("Failed to remove ambulance")
    } else {
      toast.success("Ambulance removed from tracking")
    }
  }

  const handleDismissAlert = (ambulanceId: string, signalName: string) => {
    setDismissedAlerts((prev) => {
      const next = new Set(prev)
      next.add(`${ambulanceId}-${signalName}`)
      return next
    })
  }

  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || ""
  const mapId = process.env.NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID || ""

  console.log("[v0] Google Maps API Key present:", !!apiKey, "length:", apiKey.length)
  console.log("[v0] Google Maps Map ID present:", !!mapId, "length:", mapId.length)

  const selectedAmbulance = ambulances.find((a) => a.id === selectedAmbulanceId)

  // Find the closest signal for the selected ambulance
  const closestSignal = useMemo(() => {
    if (!selectedAmbulance || signals.length === 0) return null
    let closest = signals[0]
    let minDistance = haversineDistance(
      selectedAmbulance.latitude,
      selectedAmbulance.longitude,
      closest.latitude,
      closest.longitude
    )
    for (let i = 1; i < signals.length; i++) {
      const dist = haversineDistance(
        selectedAmbulance.latitude,
        selectedAmbulance.longitude,
        signals[i].latitude,
        signals[i].longitude
      )
      if (dist < minDistance) {
        minDistance = dist
        closest = signals[i]
      }
    }
    return closest
  }, [selectedAmbulance, signals])

  return (
    <div className="flex h-screen flex-col bg-slate-50 overflow-hidden">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4 shadow-sm z-10">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="rounded-full hover:bg-slate-100" asChild>
            <Link href="/" aria-label="Back to home">
              <ArrowLeft className="size-5 text-slate-600" />
            </Link>
          </Button>
          <div className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
              <Siren className="size-4" />
            </div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Central Control
            </h1>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Badge
            variant="outline"
            className="border-emerald-500 bg-emerald-50 text-emerald-700 gap-1.5 px-3 py-1 shadow-sm"
          >
            <Radio className="size-3 animate-pulse" />
            Live
          </Badge>
          <Badge variant="outline" className="gap-1.5 px-3 py-1 border-slate-200 bg-slate-100 text-slate-700 shadow-sm">
            {ambulances.filter((a) => a.is_active).length} Active Vehicles
          </Badge>
          <div className="h-6 w-px bg-slate-200" />
          <Button
            variant="ghost"
            size="icon"
            className={`rounded-full transition-colors ${sidebarOpen ? "bg-blue-50 text-blue-600 hover:bg-blue-100" : "text-slate-600 hover:bg-slate-100"}`}
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label={sidebarOpen ? "Close sidebar" : "Open sidebar"}
          >
            {sidebarOpen ? (
              <PanelLeftClose className="size-5" />
            ) : (
              <PanelLeftOpen className="size-5" />
            )}
          </Button>
        </div>
      </header>

      {/* Body */}
      <div className="flex flex-1 overflow-hidden relative">
        {/* Sidebar */}
        <div
          className={`absolute inset-y-0 left-0 z-20 w-96 transform border-r border-slate-200 bg-white/95 backdrop-blur-md shadow-2xl transition-transform duration-300 ease-in-out flex flex-col ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}
        >
          <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
            <AmbulanceList
              ambulances={ambulances}
              nearSignalIds={nearSignalIds}
              onSelect={handleSelectAmbulance}
              onRemove={handleRemoveAmbulance}
            />
            <div className="h-px bg-slate-100" />
            <SignalManager
              signals={signals}
              isPlacingSignal={isPlacingSignal}
              onTogglePlacing={() => setIsPlacingSignal(!isPlacingSignal)}
              onDelete={handleDeleteSignal}
            />
          </div>
        </div>

        {/* Map */}
        <div className={`relative flex-1 bg-slate-100 transition-all duration-300 ${sidebarOpen ? "ml-96" : "ml-0"}`}>
          <ProximityAlert
            alerts={alerts}
            onDismiss={handleDismissAlert}
          />

          {apiKey ? (
            <APIProvider apiKey={apiKey}>
              <Map
                mapId={mapId}
                defaultCenter={DEFAULT_CENTER}
                defaultZoom={DEFAULT_ZOOM}
                center={mapCenter}
                zoom={mapZoom}
                onCenterChanged={(e) =>
                  setMapCenter({
                    lat: e.detail.center.lat,
                    lng: e.detail.center.lng,
                  })
                }
                onZoomChanged={(e) => setMapZoom(e.detail.zoom)}
                gestureHandling="greedy"
                disableDefaultUI={false}
                className="size-full"
                style={{
                  width: "100%",
                  height: "100%",
                }}
                colorScheme="DARK"
              >
                <MapEventHandler
                  isPlacingSignal={isPlacingSignal}
                  onMapClick={handleMapClick}
                />

                {/* Ambulance Markers */}
                {ambulances
                  .filter((a) => a.is_active)
                  .map((amb) => (
                    <AdvancedMarker
                      key={amb.id}
                      position={{
                        lat: amb.latitude,
                        lng: amb.longitude,
                      }}
                      title={`${amb.vehicle_number} - ${amb.driver_name}`}
                      onClick={() => handleSelectAmbulance(amb)}
                    >
                      <Pin
                        background={
                          nearSignalIds.has(amb.id) ? "#ef4444" : "#22c55e"
                        }
                        glyphColor="#ffffff"
                        borderColor={
                          nearSignalIds.has(amb.id) ? "#dc2626" : "#16a34a"
                        }
                      />
                    </AdvancedMarker>
                  ))}

                {/* Traffic Signal Markers */}
                {signals.map((sig) => (
                  <AdvancedMarker
                    key={sig.id}
                    position={{
                      lat: sig.latitude,
                      lng: sig.longitude,
                    }}
                    title={sig.name}
                  >
                    <Pin
                      background="#eab308"
                      glyphColor="#000000"
                      borderColor="#ca8a04"
                    />
                  </AdvancedMarker>
                ))}
              </Map>
            </APIProvider>
          ) : (
            <div className="flex size-full items-center justify-center bg-secondary">
              <div className="flex flex-col items-center gap-3 text-center">
                <Siren className="size-12 text-muted-foreground/30" />
                <p className="text-sm font-medium text-muted-foreground">
                  Google Maps API key not configured
                </p>
                <p className="max-w-sm text-xs text-muted-foreground/60">
                  Set the NEXT_PUBLIC_GOOGLE_MAPS_API_KEY and
                  NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID environment variables to
                  enable the map.
                </p>
              </div>
            </div>
          )}

          {/* Placing signal cursor hint */}
          {isPlacingSignal && (
            <div className="pointer-events-none absolute bottom-8 left-1/2 z-40 -translate-x-1/2 rounded-xl border border-blue-200 bg-white/90 px-6 py-3 text-sm font-semibold text-blue-700 shadow-xl shadow-blue-900/10 backdrop-blur-md">
              Click anywhere on the map to place a traffic signal
            </div>
          )}

          {/* Live Tracker Panel */}
          {selectedAmbulance && closestSignal && (
            <LiveTrackerPanel
              ambulance={selectedAmbulance}
              destinationSignal={closestSignal}
            />
          )}
        </div>
      </div>
    </div>
  )
}
