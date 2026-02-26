"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import {
  Ambulance,
  ArrowLeft,
  Loader2,
  MapPin,
  Navigation,
  Radio,
  Siren,
  WifiOff,
} from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { createClient } from "@/lib/supabase/client"

type DriverStatus = "idle" | "registering" | "active" | "error"

interface Position {
  lat: number
  lng: number
}

export function DriverPanel() {
  const [status, setStatus] = useState<DriverStatus>("idle")
  const [driverName, setDriverName] = useState("")
  const [vehicleNumber, setVehicleNumber] = useState("")
  const [position, setPosition] = useState<Position | null>(null)
  const [ambulanceId, setAmbulanceId] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [updateCount, setUpdateCount] = useState(0)

  const watchIdRef = useRef<number | null>(null)
  const lastUpdateRef = useRef<number>(0)
  const supabase = useRef(createClient())

  const stopTracking = useCallback(async () => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current)
      watchIdRef.current = null
    }
    if (ambulanceId) {
      await supabase.current
        .from("ambulances")
        .update({ is_active: false })
        .eq("id", ambulanceId)
    }
    setStatus("idle")
    setAmbulanceId(null)
    setPosition(null)
    setUpdateCount(0)
    toast.info("GPS sharing stopped")
  }, [ambulanceId])

  // cleanup on unmount
  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current)
      }
    }
  }, [])

  const startTracking = async () => {
    if (!driverName.trim() || !vehicleNumber.trim()) {
      toast.error("Please enter your name and vehicle number")
      return
    }

    if (!navigator.geolocation) {
      setErrorMsg("Geolocation is not supported by your browser")
      setStatus("error")
      return
    }

    setStatus("registering")
    setErrorMsg(null)

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude
        const lng = pos.coords.longitude
        setPosition({ lat, lng })

        // Insert new ambulance record
        const { data, error } = await supabase.current
          .from("ambulances")
          .insert({
            driver_name: driverName.trim(),
            vehicle_number: vehicleNumber.trim().toUpperCase(),
            latitude: lat,
            longitude: lng,
            is_active: true,
          })
          .select("id")
          .single()

        if (error || !data) {
          setErrorMsg("Failed to register ambulance. Please try again.")
          setStatus("error")
          toast.error("Registration failed")
          return
        }

        setAmbulanceId(data.id)
        setStatus("active")
        toast.success("GPS sharing started")

        // Start continuous tracking
        watchIdRef.current = navigator.geolocation.watchPosition(
          async (watchPos) => {
            const now = Date.now()
            // throttle updates to every 3 seconds
            if (now - lastUpdateRef.current < 3000) return
            lastUpdateRef.current = now

            const newLat = watchPos.coords.latitude
            const newLng = watchPos.coords.longitude
            setPosition({ lat: newLat, lng: newLng })

            await supabase.current
              .from("ambulances")
              .update({
                latitude: newLat,
                longitude: newLng,
                updated_at: new Date().toISOString(),
              })
              .eq("id", data.id)

            setUpdateCount((c) => c + 1)
          },
          (err) => {
            toast.error(`GPS error: ${err.message}`)
          },
          { enableHighAccuracy: true, timeout: 10000, maximumAge: 1000 }
        )
      },
      (err) => {
        setErrorMsg(`Location access denied: ${err.message}`)
        setStatus("error")
        toast.error("Could not access location")
      },
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-border px-6 py-4">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/" aria-label="Back to home">
              <ArrowLeft className="size-5" />
            </Link>
          </Button>
          <div className="flex items-center gap-2">
            <Ambulance className="size-5 text-emergency" />
            <h1 className="text-lg font-bold text-foreground">Driver Mode</h1>
          </div>
        </div>
        <Badge
          variant="outline"
          className={
            status === "active"
              ? "border-success text-success gap-1.5"
              : "border-muted-foreground text-muted-foreground gap-1.5"
          }
        >
          {status === "active" ? (
            <Radio className="size-3 animate-pulse" />
          ) : (
            <WifiOff className="size-3" />
          )}
          {status === "active" ? "Broadcasting" : "Offline"}
        </Badge>
      </header>

      {/* Main Content */}
      <main className="flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-md">
          {status === "idle" || status === "registering" || status === "error" ? (
            <Card className="border-border">
              <CardHeader>
                <div className="mb-2 flex size-12 items-center justify-center rounded-lg bg-emergency/10">
                  <Siren className="size-6 text-emergency" />
                </div>
                <CardTitle className="text-xl text-foreground">
                  Start GPS Sharing
                </CardTitle>
                <CardDescription className="text-muted-foreground">
                  Enter your details and activate live location sharing with the
                  control room.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="driverName"
                    className="text-sm font-medium text-foreground"
                  >
                    Driver Name
                  </label>
                  <input
                    id="driverName"
                    type="text"
                    value={driverName}
                    onChange={(e) => setDriverName(e.target.value)}
                    placeholder="Enter your name"
                    className="h-10 rounded-md border border-input bg-secondary px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
                    disabled={status === "registering"}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="vehicleNumber"
                    className="text-sm font-medium text-foreground"
                  >
                    Vehicle Number
                  </label>
                  <input
                    id="vehicleNumber"
                    type="text"
                    value={vehicleNumber}
                    onChange={(e) => setVehicleNumber(e.target.value)}
                    placeholder="e.g. KA-01-AB-1234"
                    className="h-10 rounded-md border border-input bg-secondary px-3 text-sm text-foreground uppercase placeholder:text-muted-foreground placeholder:normal-case focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
                    disabled={status === "registering"}
                  />
                </div>

                {errorMsg && (
                  <p className="rounded-md bg-emergency/10 p-3 text-sm text-emergency">
                    {errorMsg}
                  </p>
                )}

                <Button
                  onClick={startTracking}
                  disabled={status === "registering"}
                  className="w-full bg-emergency text-emergency-foreground hover:bg-emergency/90"
                  size="lg"
                >
                  {status === "registering" ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      Connecting...
                    </>
                  ) : (
                    <>
                      <Navigation className="size-4" />
                      Start Sharing Location
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="flex flex-col gap-6">
              {/* Active Status Card */}
              <Card className="border-success/30 bg-success/5">
                <CardContent className="flex flex-col items-center gap-4 pt-6">
                  <div className="relative">
                    <div className="flex size-16 items-center justify-center rounded-full bg-success/20">
                      <Radio className="size-8 text-success" />
                    </div>
                    <span className="absolute -right-1 -top-1 flex size-4">
                      <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-75" />
                      <span className="relative inline-flex size-4 rounded-full bg-success" />
                    </span>
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-bold text-foreground">
                      Live - Sharing Location
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Control room can see your position
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Info Cards */}
              <div className="grid grid-cols-2 gap-4">
                <Card className="border-border">
                  <CardContent className="flex flex-col gap-1 pt-4 pb-4">
                    <span className="text-xs text-muted-foreground">
                      Driver
                    </span>
                    <span className="truncate text-sm font-semibold text-foreground">
                      {driverName}
                    </span>
                  </CardContent>
                </Card>
                <Card className="border-border">
                  <CardContent className="flex flex-col gap-1 pt-4 pb-4">
                    <span className="text-xs text-muted-foreground">
                      Vehicle
                    </span>
                    <span className="truncate font-mono text-sm font-semibold text-foreground">
                      {vehicleNumber.toUpperCase()}
                    </span>
                  </CardContent>
                </Card>
              </div>

              {/* Position Card */}
              {position && (
                <Card className="border-border">
                  <CardContent className="flex flex-col gap-3 pt-4 pb-4">
                    <div className="flex items-center gap-2">
                      <MapPin className="size-4 text-emergency" />
                      <span className="text-sm font-medium text-foreground">
                        Current Position
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-md bg-secondary p-3">
                        <span className="block text-xs text-muted-foreground">
                          Latitude
                        </span>
                        <span className="font-mono text-sm text-foreground">
                          {position.lat.toFixed(6)}
                        </span>
                      </div>
                      <div className="rounded-md bg-secondary p-3">
                        <span className="block text-xs text-muted-foreground">
                          Longitude
                        </span>
                        <span className="font-mono text-sm text-foreground">
                          {position.lng.toFixed(6)}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between rounded-md bg-secondary p-3">
                      <span className="text-xs text-muted-foreground">
                        Position updates sent
                      </span>
                      <span className="font-mono text-sm font-semibold text-success">
                        {updateCount}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Stop Button */}
              <Button
                onClick={stopTracking}
                variant="destructive"
                size="lg"
                className="w-full"
              >
                Stop Sharing Location
              </Button>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
