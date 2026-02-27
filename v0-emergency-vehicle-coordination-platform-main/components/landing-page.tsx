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
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-border px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-lg bg-emergency">
            <Siren className="size-5 text-emergency-foreground" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
              ResQ
            </h1>
            <p className="text-xs font-medium text-slate-500">
              Emergency Coordination
            </p>
          </div>
        </div>
        <Badge variant="outline" className="border-emerald-500 bg-emerald-50 text-emerald-700 gap-1.5 px-3 py-1">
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
              className="border-red-200 bg-red-50 text-red-600 px-4 py-1.5 text-sm font-medium shadow-sm"
            >
              <Radio className="mr-2 size-4" />
              Smart Emergency Coordination
            </Badge>
            <h2 className="max-w-3xl text-balance text-5xl font-extrabold tracking-tight text-slate-900 md:text-6xl">
              Clear the path. <span className="text-red-600">Save lives.</span>
            </h2>
            <p className="max-w-2xl text-pretty text-lg text-slate-600 leading-relaxed">
              An intelligent traffic coordination platform designed to give emergency vehicles priority access. Seamlessly connecting drivers with city control rooms.
            </p>
          </div>

          <div className="grid w-full grid-cols-1 gap-8 md:grid-cols-2 mt-4">
            {/* Driver Mode Card */}
            <Card className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border-slate-100 bg-white p-8 shadow-xl shadow-slate-200/50 transition-all hover:-translate-y-1 hover:shadow-2xl hover:shadow-red-500/10">
              <div className="absolute top-0 left-0 h-1.5 w-full bg-red-600" />
              <div className="flex flex-col">
                <div className="mb-6 flex size-16 items-center justify-center rounded-2xl bg-red-50 text-red-600 shadow-inner group-hover:scale-110 transition-transform">
                  <Ambulance className="size-8" />
                </div>
                <h3 className="mb-3 text-3xl font-bold text-slate-900">
                  Driver Mode
                </h3>
                <p className="mb-8 text-slate-600 leading-relaxed">
                  For emergency responders. Activate your beacon to securely broadcast your live location and request priority traffic clearance along your route.
                </p>
                <ul className="mb-10 flex flex-col gap-4 text-slate-700 font-medium">
                  <li className="flex items-center gap-3">
                    <div className="flex size-6 items-center justify-center rounded-full bg-red-100 text-red-600">
                      <MapPin className="size-3.5" />
                    </div>
                    Live GPS Location Sharing
                  </li>
                  <li className="flex items-center gap-3">
                    <div className="flex size-6 items-center justify-center rounded-full bg-red-100 text-red-600">
                      <Shield className="size-3.5" />
                    </div>
                    Secure Authentication
                  </li>
                </ul>
              </div>
              <Button
                asChild
                className="w-full h-14 rounded-xl bg-red-600 text-lg font-bold text-white shadow-lg shadow-red-600/30 hover:bg-red-700 transition-all active:scale-[0.98]"
              >
                <Link href="/driver">
                  Activate Emergency Mode
                  <ArrowRight className="ml-2 size-5" />
                </Link>
              </Button>
            </Card>

            {/* Control Room Card */}
            <Card className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border-slate-100 bg-white p-8 shadow-xl shadow-slate-200/50 transition-all hover:-translate-y-1 hover:shadow-2xl hover:shadow-blue-500/10">
              <div className="absolute top-0 left-0 h-1.5 w-full bg-blue-600" />
              <div className="flex flex-col">
                <div className="mb-6 flex size-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 shadow-inner group-hover:scale-110 transition-transform">
                  <TrafficCone className="size-8" />
                </div>
                <h3 className="mb-3 text-3xl font-bold text-slate-900">
                  Control Room
                </h3>
                <p className="mb-8 text-slate-600 leading-relaxed">
                  For city authorities. Monitor active emergencies on a unified live map, manage traffic signal grid, and automatically clear paths for approaching vehicles.
                </p>
                <ul className="mb-10 flex flex-col gap-4 text-slate-700 font-medium">
                  <li className="flex items-center gap-3">
                    <div className="flex size-6 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                      <Activity className="size-3.5" />
                    </div>
                    Unified Tracking Dashboard
                  </li>
                  <li className="flex items-center gap-3">
                    <div className="flex size-6 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                      <TrafficCone className="size-3.5" />
                    </div>
                    Automated Signal Alerts
                  </li>
                </ul>
              </div>
              <Button
                asChild
                className="w-full h-14 rounded-xl bg-blue-600 text-lg font-bold text-white shadow-lg shadow-blue-600/30 hover:bg-blue-700 transition-all active:scale-[0.98]"
              >
                <Link href="/control-room">
                  Enter Control Room
                  <ArrowRight className="ml-2 size-5" />
                </Link>
              </Button>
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
      <footer className="border-t border-slate-100 bg-slate-50 px-6 py-6 mt-12">
        <p className="text-center text-sm font-medium text-slate-500">
          ResQ Emergency Coordination System &copy; {new Date().getFullYear()}
        </p>
      </footer>
    </div>
  )
}
