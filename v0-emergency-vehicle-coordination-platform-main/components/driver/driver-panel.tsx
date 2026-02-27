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
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4 shadow-sm">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="rounded-full hover:bg-slate-100" asChild>
            <Link href="/" aria-label="Back to home">
              <ArrowLeft className="size-5 text-slate-600" />
            </Link>
          </Button>
          <div className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-lg bg-red-100 text-red-600">
              <Ambulance className="size-4" />
            </div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Driver Mode</h1>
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
        <div className="w-full max-w-lg">
          {status === "idle" || status === "registering" || status === "error" ? (
            <Card className="overflow-hidden rounded-3xl border-slate-100 bg-white shadow-xl shadow-slate-200/50">
              <div className="h-2 w-full bg-red-600" />
              <CardHeader className="p-8 pb-4 text-center">
                <div className="mx-auto mb-4 flex size-20 items-center justify-center rounded-full bg-red-50 text-red-600 shadow-inner">
                  <Siren className="size-10" />
                </div>
                <CardTitle className="text-3xl font-extrabold text-slate-900">
                  Ready to Deploy
                </CardTitle>
                <CardDescription className="mt-2 text-base text-slate-500">
                  Enter your credentials to activate Emergency Mode and broadcast priority routing.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-5 p-8 pt-2">
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="driverName"
                    className="text-sm font-semibold text-slate-700"
                  >
                    Driver Name
                  </label>
                  <input
                    id="driverName"
                    type="text"
                    value={driverName}
                    onChange={(e) => setDriverName(e.target.value)}
                    placeholder="Enter your name"
                    className="h-12 rounded-xl border border-slate-200 bg-slate-50 px-4 text-base text-slate-900 transition-colors placeholder:text-slate-400 focus:border-red-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-red-500"
                    disabled={status === "registering"}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="vehicleNumber"
                    className="text-sm font-semibold text-slate-700"
                  >
                    Vehicle ID
                  </label>
                  <input
                    id="vehicleNumber"
                    type="text"
                    value={vehicleNumber}
                    onChange={(e) => setVehicleNumber(e.target.value)}
                    placeholder="e.g. KA-01-AB-1234"
                    className="h-12 rounded-xl border border-slate-200 bg-slate-50 px-4 text-base font-mono uppercase text-slate-900 transition-colors placeholder:text-slate-400 placeholder:normal-case focus:border-red-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-red-500"
                    disabled={status === "registering"}
                  />
                </div>

                {errorMsg && (
                  <div className="rounded-xl bg-red-50 p-4 text-sm font-medium text-red-700 border border-red-100">
                    {errorMsg}
                  </div>
                )}

                <Button
                  onClick={startTracking}
                  disabled={status === "registering"}
                  className="mt-4 w-full h-16 rounded-xl bg-red-600 text-xl font-bold text-white shadow-lg shadow-red-600/30 transition-all hover:bg-red-700 active:scale-[0.98]"
                  size="lg"
                >
                  {status === "registering" ? (
                    <>
                      <Loader2 className="mr-3 size-6 animate-spin" />
                      Authenticating...
                    </>
                  ) : (
                    <>
                      <Navigation className="mr-3 size-6" />
                      Activate Emergency Mode
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="flex flex-col gap-6 w-full animate-in fade-in slide-in-from-bottom-4 duration-500">
              {/* Active Status Card */}
              <Card className="overflow-hidden rounded-3xl border-emerald-100 bg-white shadow-xl shadow-emerald-200/40">
                <div className="h-2 w-full bg-emerald-500" />
                <CardContent className="flex flex-col items-center gap-6 p-8">
                  <div className="relative">
                    <div className="flex size-24 items-center justify-center rounded-full bg-emerald-50 text-emerald-500 shadow-inner">
                      <Radio className="size-12" />
                    </div>
                    <span className="absolute -right-2 top-0 flex size-6">
                      <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex size-6 rounded-full border-2 border-white bg-emerald-500" />
                    </span>
                  </div>
                  <div className="text-center">
                    <p className="text-3xl font-extrabold text-slate-900 tracking-tight">
                      System Active
                    </p>
                    <p className="mt-2 text-lg font-medium text-emerald-600">
                      Broadcasting Priority Signal
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      Secure connection established with Central Control
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Info Cards */}
              <div className="grid grid-cols-2 gap-4">
                <Card className="rounded-2xl border-slate-100 bg-white shadow-sm">
                  <CardContent className="flex flex-col gap-1 p-5">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Operator ID
                    </span>
                    <span className="truncate text-lg font-bold text-slate-900">
                      {driverName}
                    </span>
                  </CardContent>
                </Card>
                <Card className="rounded-2xl border-slate-100 bg-white shadow-sm">
                  <CardContent className="flex flex-col gap-1 p-5">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Vehicle ID
                    </span>
                    <span className="truncate font-mono text-lg font-bold text-slate-900">
                      {vehicleNumber.toUpperCase()}
                    </span>
                  </CardContent>
                </Card>
              </div>

              {/* Position Card */}
              {position && (
                <Card className="rounded-2xl border-slate-100 bg-white shadow-sm">
                  <CardContent className="flex flex-col gap-4 p-5">
                    <div className="flex items-center gap-3">
                      <div className="flex size-8 items-center justify-center rounded-full bg-slate-100 text-slate-600">
                        <MapPin className="size-4" />
                      </div>
                      <span className="text-base font-bold text-slate-900">
                        Live Telemetry
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                        <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                          Latitude
                        </span>
                        <span className="font-mono text-base font-medium text-slate-900">
                          {position.lat.toFixed(6)}
                        </span>
                      </div>
                      <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                        <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                          Longitude
                        </span>
                        <span className="font-mono text-base font-medium text-slate-900">
                          {position.lng.toFixed(6)}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between rounded-xl border border-emerald-100 bg-emerald-50 p-4">
                      <span className="text-sm font-semibold text-emerald-800">
                        Packets Transmitted
                      </span>
                      <span className="font-mono text-lg font-bold text-emerald-600">
                        {updateCount}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Stop Button */}
              <Button
                onClick={stopTracking}
                variant="outline"
                size="lg"
                className="mt-2 w-full h-14 rounded-xl border-slate-200 bg-white text-base font-bold text-slate-600 hover:bg-slate-50 hover:text-red-600 transition-colors"
              >
                End Mission & Disconnect
              </Button>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
