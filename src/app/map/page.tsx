"use client";

import React, { useMemo, useState } from "react";
import {
  Activity,
  Ambulance,
  Camera,
  Car,
  Layers,
  MapPin,
  Route,
  ShieldAlert,
  Siren,
  TrafficCone,
} from "lucide-react";
import { useAppContext } from "@/context/AppContext";

const LiveMapPage = () => {
  const {
    currentCity,
    stats,
    hotspots,
    cameras,
    accidents,
    emergencyEvents,
    intersections,
    addNotification,
    role,
    canManageSignals,
  } = useAppContext();

  const [showHeatmap, setShowHeatmap] = useState(true);
  const [showCameras, setShowCameras] = useState(true);
  const [showAccidents, setShowAccidents] = useState(true);
  const [showEmergency, setShowEmergency] = useState(true);
  const [selectedLayer, setSelectedLayer] = useState<string | null>(null);

  const cityCameras = cameras.filter((item) => item.city === currentCity).slice(0, 10);
  const cityAccidents = accidents.filter((item) => item.city === currentCity).slice(0, 6);
  const cityEmergency = emergencyEvents.filter((item) => item.city === currentCity).slice(0, 4);

  const boardMarkers = useMemo(
    () =>
      intersections.slice(0, 8).map((intersection, index) => ({
        ...intersection,
        x: 12 + (index % 4) * 23,
        y: 18 + Math.floor(index / 4) * 32,
      })),
    [intersections]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <MapPin className="h-5 w-5 text-primary" />
            <span className="text-xs font-black uppercase tracking-[0.2em] text-primary">Smart City Geospatial Grid</span>
          </div>
          <h2 className="text-3xl font-black uppercase tracking-tighter text-gray-800">{currentCity} Live Operations Map</h2>
          <p className="mt-1 text-sm font-bold uppercase tracking-widest text-gray-400">
            Cameras, hotspots, emergency corridors, and incident overlays
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => {
              if (!canManageSignals) {
                addNotification("error", `Road-block controls require command access. Active role: ${role}.`);
                return;
              }
              addNotification("warning", `Tactical diversion plan published for ${currentCity} central corridor.`);
            }}
            className="rounded-2xl bg-primary px-6 py-2.5 text-[10px] font-black uppercase tracking-[0.2em] text-white shadow-lg shadow-primary/20 transition-all hover:bg-red-700"
          >
            Deploy Diversion
          </button>
          <div className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-white px-5 py-2.5 shadow-sm">
            <div className="h-2 w-2 animate-pulse rounded-full bg-success" />
            <span className="text-[10px] font-black uppercase tracking-widest text-gray-600">
              {stats.activeCameras} camera nodes active
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <div className="relative min-h-[640px] overflow-hidden rounded-[36px] border border-gray-100 bg-[#0b1220] shadow-2xl">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(211,47,47,0.18),_transparent_35%),linear-gradient(180deg,_rgba(15,23,42,0.85),_rgba(2,6,23,1))]" />
            <div
              className="absolute inset-0 opacity-10"
              style={{
                backgroundImage:
                  "linear-gradient(rgba(255,255,255,0.14) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.14) 1px, transparent 1px)",
                backgroundSize: "72px 72px",
              }}
            />

            <div className="absolute left-[8%] top-[22%] h-[14px] w-[72%] -rotate-[8deg] rounded-full bg-white/10" />
            <div className="absolute left-[18%] top-[48%] h-[16px] w-[66%] rotate-[12deg] rounded-full bg-white/10" />
            <div className="absolute left-[30%] top-[14%] h-[60%] w-[14px] rounded-full bg-white/10" />
            <div className="absolute left-[58%] top-[18%] h-[55%] w-[14px] rounded-full bg-white/10" />

            {showHeatmap &&
              hotspots.slice(0, 8).map((hotspot, index) => (
                <div
                  key={hotspot.id}
                  className="absolute rounded-full blur-2xl"
                  style={{
                    left: `${12 + (index % 4) * 22}%`,
                    top: `${18 + Math.floor(index / 4) * 28}%`,
                    width: `${80 + hotspot.intensity}px`,
                    height: `${80 + hotspot.intensity}px`,
                    background:
                      hotspot.category === "Congestion"
                        ? "rgba(244, 63, 94, 0.32)"
                        : hotspot.category === "Violation"
                          ? "rgba(249, 115, 22, 0.28)"
                          : "rgba(59, 130, 246, 0.26)",
                  }}
                />
              ))}

            {boardMarkers.map((marker) => (
              <button
                key={marker.id}
                onClick={() => setSelectedLayer(marker.id)}
                className="absolute -translate-x-1/2 -translate-y-1/2"
                style={{ left: `${marker.x}%`, top: `${marker.y}%` }}
              >
                <div className="rounded-2xl border border-white/10 bg-white/10 p-3 text-white shadow-xl backdrop-blur-md transition-all hover:bg-white/20">
                  <TrafficCone className="h-5 w-5" />
                </div>
              </button>
            ))}

            {showCameras &&
              cityCameras.map((camera, index) => (
                <button
                  key={camera.id}
                  onClick={() => setSelectedLayer(camera.id)}
                  className="absolute -translate-x-1/2 -translate-y-1/2"
                  style={{ left: `${16 + (index % 5) * 16}%`, top: `${24 + Math.floor(index / 5) * 42}%` }}
                >
                  <div className="rounded-2xl border border-primary/30 bg-primary/20 p-3 text-white shadow-xl backdrop-blur-md transition-all hover:scale-105">
                    <Camera className="h-5 w-5" />
                  </div>
                </button>
              ))}

            {showAccidents &&
              cityAccidents.map((accident, index) => (
                <button
                  key={accident.id}
                  onClick={() => setSelectedLayer(accident.id)}
                  className="absolute -translate-x-1/2 -translate-y-1/2"
                  style={{ left: `${24 + (index % 3) * 22}%`, top: `${62 + Math.floor(index / 3) * 14}%` }}
                >
                  <div className="rounded-full border border-red-400/40 bg-red-500/20 p-3 text-white shadow-xl backdrop-blur-md">
                    <ShieldAlert className="h-5 w-5" />
                  </div>
                </button>
              ))}

            {showEmergency &&
              cityEmergency.map((event, index) => (
                <button
                  key={event.id}
                  onClick={() => setSelectedLayer(event.id)}
                  className="absolute -translate-x-1/2 -translate-y-1/2"
                  style={{ left: `${14 + index * 18}%`, top: `${10 + index * 12}%` }}
                >
                  <div className="rounded-full border border-emerald-400/40 bg-emerald-500/20 p-3 text-white shadow-xl backdrop-blur-md">
                    {event.type === "Ambulance" ? <Ambulance className="h-5 w-5" /> : <Siren className="h-5 w-5" />}
                  </div>
                </button>
              ))}

            <div className="absolute left-6 top-6 flex flex-wrap gap-3">
              {[
                { id: "heat", label: "Heatmap", active: showHeatmap, toggle: setShowHeatmap, icon: Layers },
                { id: "cams", label: "Cameras", active: showCameras, toggle: setShowCameras, icon: Camera },
                { id: "acc", label: "Accidents", active: showAccidents, toggle: setShowAccidents, icon: ShieldAlert },
                { id: "emg", label: "Emergency", active: showEmergency, toggle: setShowEmergency, icon: Route },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => item.toggle(!item.active)}
                  className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-[10px] font-black uppercase tracking-widest backdrop-blur-md transition-all ${
                    item.active
                      ? "border-primary bg-primary text-white"
                      : "border-white/10 bg-white/10 text-white hover:bg-white/20"
                  }`}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </button>
              ))}
            </div>

            <div className="absolute bottom-6 left-6 right-6 grid gap-4 lg:grid-cols-4">
              {[
                { label: "Tracked Vehicles", value: stats.totalVehicles.toLocaleString(), icon: Car },
                { label: "Congestion Index", value: `${stats.congestionIndex}%`, icon: Activity },
                { label: "Active Incidents", value: `${stats.incidents}`, icon: ShieldAlert },
                { label: "Avg Corridor Speed", value: `${stats.avgSpeed} km/h`, icon: Route },
              ].map((card) => (
                <div key={card.label} className="rounded-[28px] border border-white/10 bg-black/35 p-5 text-white shadow-2xl backdrop-blur-md">
                  <div className="mb-3 flex items-center gap-3">
                    <div className="rounded-xl bg-white/10 p-2">
                      <card.icon className="h-4 w-4" />
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-white/60">{card.label}</span>
                  </div>
                  <p className="text-2xl font-black tracking-tight">{card.value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-8 xl:col-span-4">
          <div className="rounded-[32px] border border-gray-100 bg-white p-8 shadow-sm">
            <div className="mb-6 flex items-center gap-3">
              <Layers className="h-5 w-5 text-primary" />
              <h3 className="text-sm font-black uppercase tracking-widest text-gray-800">Hotspot Matrix</h3>
            </div>
            <div className="space-y-4">
              {hotspots.slice(0, 5).map((hotspot) => (
                <div key={hotspot.id} className="rounded-2xl border border-gray-100 bg-gray-50 p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-xs font-black uppercase text-gray-800">{hotspot.label}</span>
                    <span className="rounded-lg bg-white px-3 py-1 text-[9px] font-black uppercase tracking-widest text-gray-500">
                      {hotspot.category}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-gray-200">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${hotspot.intensity}%` }} />
                  </div>
                  <p className="mt-2 text-[10px] font-bold uppercase tracking-widest text-gray-400">
                    intensity score: {hotspot.intensity}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[32px] border border-gray-100 bg-white p-8 shadow-sm">
            <div className="mb-6 flex items-center gap-3">
              <Route className="h-5 w-5 text-primary" />
              <h3 className="text-sm font-black uppercase tracking-widest text-gray-800">Live Priority Routes</h3>
            </div>
            <div className="space-y-4">
              {cityEmergency.map((event) => (
                <div key={event.id} className="rounded-2xl border border-gray-100 bg-gray-50 p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-black uppercase text-gray-800">{event.type}</span>
                    <span className="text-[10px] font-black uppercase tracking-widest text-primary">{event.status}</span>
                  </div>
                  <p className="text-sm font-bold text-gray-600">{event.route}</p>
                  <p className="mt-2 text-[10px] font-bold uppercase tracking-widest text-gray-400">
                    eta {event.eta} min • {event.priority} priority
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[32px] border border-gray-100 bg-white p-8 shadow-sm">
            <div className="mb-6 flex items-center gap-3">
              <MapPin className="h-5 w-5 text-primary" />
              <h3 className="text-sm font-black uppercase tracking-widest text-gray-800">Selected Node</h3>
            </div>
            <div className="rounded-3xl border border-gray-100 bg-gray-50 p-5">
              <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Focus object</p>
              <p className="mt-2 text-lg font-black text-gray-800">{selectedLayer ?? "Tap a node on the map"}</p>
              <p className="mt-3 text-sm font-bold leading-relaxed text-gray-500">
                The geospatial board remains fully interactive in demo mode even without external GIS providers. Camera, incident,
                congestion, and emergency overlays are seeded from the shared smart-city simulation dataset.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveMapPage;
