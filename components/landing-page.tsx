"use client"

import Link from "next/link"
import {
  Ambulance,
  Radio,
  MapPin,
  Shield,
  ArrowRight,
  Activity,
  Siren,
  TrafficCone,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-border px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-lg bg-emergency">
            <Siren className="size-5 text-emergency-foreground" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-foreground">
              RapidRoute
            </h1>
            <p className="text-xs text-muted-foreground">
              Emergency Coordination
            </p>
          </div>
        </div>
        <Badge variant="outline" className="border-success text-success gap-1.5">
          <Activity className="size-3" />
          System Online
        </Badge>
      </header>

      {/* Hero Section */}
      <main className="flex flex-1 flex-col items-center justify-center px-6 py-12">
        <div className="mx-auto flex w-full max-w-4xl flex-col items-center gap-10">
          {/* Hero Text */}
          <div className="flex flex-col items-center gap-4 text-center">
            <Badge
              variant="outline"
              className="border-emergency/40 bg-emergency/10 text-emergency"
            >
              <Radio className="size-3" />
              Real-Time Coordination Platform
            </Badge>
            <h2 className="max-w-2xl text-balance text-4xl font-bold tracking-tight text-foreground md:text-5xl">
              Every second counts in an emergency
            </h2>
            <p className="max-w-lg text-pretty text-muted-foreground leading-relaxed">
              Coordinate ambulance movements with traffic police in real time.
              Share live GPS data, track vehicles on the map, and get proximity
              alerts at traffic signals.
            </p>
          </div>

          {/* Mode Selection Cards */}
          <div className="grid w-full grid-cols-1 gap-6 md:grid-cols-2">
            {/* Driver Mode Card */}
            <Card className="group relative overflow-hidden border-border transition-all hover:border-emergency/50 hover:shadow-lg hover:shadow-emergency/5">
              <div className="absolute inset-0 bg-gradient-to-br from-emergency/5 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
              <CardHeader className="relative">
                <div className="mb-2 flex size-12 items-center justify-center rounded-lg bg-emergency/10">
                  <Ambulance className="size-6 text-emergency" />
                </div>
                <CardTitle className="text-xl text-foreground">
                  Driver Mode
                </CardTitle>
                <CardDescription className="text-muted-foreground leading-relaxed">
                  For ambulance drivers. Share your live GPS location with the
                  control room so traffic can be coordinated along your route.
                </CardDescription>
              </CardHeader>
              <CardContent className="relative">
                <ul className="mb-6 flex flex-col gap-2.5 text-sm text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <MapPin className="size-4 shrink-0 text-emergency" />
                    Live GPS location sharing
                  </li>
                  <li className="flex items-center gap-2">
                    <Radio className="size-4 shrink-0 text-emergency" />
                    Real-time position updates
                  </li>
                  <li className="flex items-center gap-2">
                    <Shield className="size-4 shrink-0 text-emergency" />
                    One-tap activation
                  </li>
                </ul>
                <Button
                  asChild
                  className="w-full bg-emergency text-emergency-foreground hover:bg-emergency/90"
                  size="lg"
                >
                  <Link href="/driver">
                    Enter Driver Mode
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>

            {/* Control Room Card */}
            <Card className="group relative overflow-hidden border-border transition-all hover:border-accent/50 hover:shadow-lg hover:shadow-accent/5">
              <div className="absolute inset-0 bg-gradient-to-br from-accent/5 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
              <CardHeader className="relative">
                <div className="mb-2 flex size-12 items-center justify-center rounded-lg bg-accent/10">
                  <TrafficCone className="size-6 text-accent" />
                </div>
                <CardTitle className="text-xl text-foreground">
                  Control Room
                </CardTitle>
                <CardDescription className="text-muted-foreground leading-relaxed">
                  For traffic police. Track all active ambulances on a live map,
                  manage traffic signals, and receive proximity alerts.
                </CardDescription>
              </CardHeader>
              <CardContent className="relative">
                <ul className="mb-6 flex flex-col gap-2.5 text-sm text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <MapPin className="size-4 shrink-0 text-accent" />
                    Real-time ambulance tracking
                  </li>
                  <li className="flex items-center gap-2">
                    <TrafficCone className="size-4 shrink-0 text-accent" />
                    Traffic signal management
                  </li>
                  <li className="flex items-center gap-2">
                    <Siren className="size-4 shrink-0 text-accent" />
                    Proximity alerts at 1.5 km
                  </li>
                </ul>
                <Button
                  asChild
                  className="w-full bg-accent text-accent-foreground hover:bg-accent/90"
                  size="lg"
                >
                  <Link href="/control-room">
                    Enter Control Room
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* How It Works */}
          <div className="flex w-full flex-col items-center gap-6">
            <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
              How it works
            </h3>
            <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-3">
              {[
                {
                  step: "01",
                  title: "Driver Activates",
                  desc: "Ambulance driver starts GPS sharing with one tap",
                },
                {
                  step: "02",
                  title: "Live Tracking",
                  desc: "Control room sees the ambulance moving in real time on the map",
                },
                {
                  step: "03",
                  title: "Signal Alerts",
                  desc: "Alert triggers when ambulance is within 1.5 km of a traffic signal",
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="flex flex-col gap-2 rounded-lg border border-border bg-card p-5"
                >
                  <span className="font-mono text-xs font-bold text-emergency">
                    {item.step}
                  </span>
                  <span className="text-sm font-semibold text-foreground">
                    {item.title}
                  </span>
                  <span className="text-sm text-muted-foreground leading-relaxed">
                    {item.desc}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border px-6 py-4">
        <p className="text-center text-xs text-muted-foreground">
          RapidRoute Emergency Coordination Platform
        </p>
      </footer>
    </div>
  )
}
