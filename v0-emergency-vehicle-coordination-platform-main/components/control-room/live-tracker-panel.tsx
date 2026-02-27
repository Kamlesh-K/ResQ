"use client"

import { useEffect, useState } from "react"
import { useMapsLibrary, type useMap } from "@vis.gl/react-google-maps"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Loader2, Route, Clock, Radio } from "lucide-react"
import { AmbulanceRecord } from "./ambulance-list"
import { TrafficSignal } from "./signal-manager"

interface LiveTrackerPanelProps {
    ambulance: AmbulanceRecord
    destinationSignal: TrafficSignal
}

export function LiveTrackerPanel({
    ambulance,
    destinationSignal,
}: LiveTrackerPanelProps) {
    const routesLib = useMapsLibrary("routes")

    const [distance, setDistance] = useState<string | null>(null)
    const [duration, setDuration] = useState<string | null>(null)
    const [progress, setProgress] = useState(0)

    useEffect(() => {
        if (!routesLib || !ambulance || !destinationSignal) return

        const distanceMatrixService = new routesLib.DistanceMatrixService()

        const calculateDistance = () => {
            distanceMatrixService.getDistanceMatrix(
                {
                    origins: [{ lat: ambulance.latitude, lng: ambulance.longitude }],
                    destinations: [
                        { lat: destinationSignal.latitude, lng: destinationSignal.longitude },
                    ],
                    travelMode: google.maps.TravelMode.DRIVING,
                },
                (response, status) => {
                    if (
                        status === google.maps.DistanceMatrixStatus.OK &&
                        response?.rows?.[0]?.elements?.[0]?.status === "OK"
                    ) {
                        const element = response.rows[0].elements[0]

                        // Handle distance text (e.g. "2.4 km")
                        const distanceText = element.distance.text
                        setDistance(distanceText)

                        // Handle duration text with traffic (e.g. "5 mins")
                        // Try duration_in_traffic first, fallback to standard duration
                        const durationText = element.duration_in_traffic?.text || element.duration.text
                        setDuration(durationText)

                        // Very simple simulated progress percentage based on remaining distance
                        // Assuming 5000 meters (5km) as a typical maximum tracking range for the scale
                        const remainingMeters = element.distance.value
                        const percentage = Math.max(0, Math.min(100, 100 - (remainingMeters / 5000) * 100))
                        setProgress(percentage)
                    } else {
                        console.error("Distance Matrix API failed or returned non-OK status:", status, response?.rows?.[0]?.elements?.[0]?.status)
                        setDistance("N/A")
                        setDuration("N/A")
                        setProgress(0)
                    }
                }
            )
        }

        calculateDistance()

        // Recalculate every 10 seconds to keep ETA live
        const interval = setInterval(calculateDistance, 10000)
        return () => clearInterval(interval)
    }, [routesLib, ambulance, destinationSignal])

    return (
        <Card className="pointer-events-auto absolute bottom-8 left-1/2 z-50 w-full max-w-md -translate-x-1/2 overflow-hidden rounded-2xl border-blue-200 bg-white shadow-2xl shadow-blue-900/10">
            <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-5 py-3">
                <div className="flex items-center gap-2">
                    <div className="flex size-2 items-center justify-center">
                        <span className="absolute inline-flex size-2 animate-ping rounded-full bg-emerald-400 opacity-75" />
                        <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
                    </div>
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Live Vehicle Tracking
                    </span>
                </div>
                <span className="font-mono text-sm font-bold text-slate-900">
                    {ambulance.vehicle_number.toUpperCase()}
                </span>
            </div>

            <CardContent className="flex flex-col gap-5 p-6">
                <div className="flex items-center justify-between">
                    <div className="flex flex-col">
                        <span className="text-sm font-medium text-slate-500 mb-1">
                            Destination Signal
                        </span>
                        <span className="text-xl font-bold text-blue-700">
                            {destinationSignal.name}
                        </span>
                    </div>

                    <div className="flex size-12 items-center justify-center rounded-full bg-blue-50 text-blue-600 shadow-inner">
                        <Radio className="size-6 animate-pulse" />
                    </div>
                </div>

                <div className="flex flex-col gap-2">
                    <div className="flex justify-between text-sm font-semibold text-slate-700">
                        <span>En Route</span>
                        <span>Arriving Soon</span>
                    </div>
                    <Progress value={progress} className="h-3 rounded-full bg-slate-100" indicatorClassName="bg-blue-600 rounded-full transition-all duration-1000 ease-in-out" />
                </div>

                <div className="grid grid-cols-2 gap-4 rounded-xl border border-slate-100 bg-slate-50 p-4">
                    <div className="flex flex-col gap-1 border-r border-slate-200">
                        <div className="flex items-center gap-1.5 text-slate-500">
                            <Clock className="size-4" />
                            <span className="text-xs font-semibold uppercase tracking-wider">
                                Live ETA
                            </span>
                        </div>
                        {duration ? (
                            <span className="text-2xl font-extrabold text-slate-900 tracking-tight">
                                {duration}
                            </span>
                        ) : (
                            <Loader2 className="size-5 animate-spin text-slate-400 mt-1" />
                        )}
                    </div>

                    <div className="flex flex-col gap-1 pl-2">
                        <div className="flex items-center gap-1.5 text-slate-500">
                            <Route className="size-4" />
                            <span className="text-xs font-semibold uppercase tracking-wider">
                                Distance
                            </span>
                        </div>
                        {distance ? (
                            <span className="text-2xl font-extrabold text-slate-900 tracking-tight">
                                {distance}
                            </span>
                        ) : (
                            <Loader2 className="size-5 animate-spin text-slate-400 mt-1" />
                        )}
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}
