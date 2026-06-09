"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  Camera,
  CheckCircle,
  Clock,
  Download,
  ExternalLink,
  Filter,
  MapPin,
  Search,
  ShieldAlert,
  X,
} from "lucide-react";
import { useAppContext, City, Violation } from "@/context/AppContext";

const ViolationsPage = () => {
  const { currentCity, violations: allViolations, addNotification } = useAppContext();
  const [search, setSearch] = useState("");
  const [filterCity, setFilterCity] = useState<City | "All">(currentCity);
  const [selectedViolation, setSelectedViolation] = useState<Violation | null>(null);

  const filteredViolations = useMemo(
    () =>
      allViolations.filter((item) => {
        const matchesSearch =
          item.vehicle.toLowerCase().includes(search.toLowerCase()) ||
          item.id.toLowerCase().includes(search.toLowerCase()) ||
          item.type.toLowerCase().includes(search.toLowerCase());
        const matchesCity = filterCity === "All" || item.city === filterCity;
        return matchesSearch && matchesCity;
      }),
    [allViolations, filterCity, search]
  );

  const handleDownloadChallan = (violation: Violation) => {
    const content = [
      `E-Challan: ${violation.id}`,
      `Vehicle: ${violation.vehicle}`,
      `Type: ${violation.type}`,
      `Location: ${violation.location}`,
      `City: ${violation.city}`,
      `Fine: Rs ${violation.fineAmount}`,
      `Camera: ${violation.cameraId}`,
      `Timestamp: ${violation.time}`,
    ].join("\n");

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${violation.id}.txt`;
    link.click();
    URL.revokeObjectURL(link.href);
    addNotification("success", `E-Challan package exported for ${violation.vehicle}.`, violation.city);
  };

  const cities: (City | "All")[] = ["All", "Delhi", "Mumbai", "Bangalore", "Lucknow", "Meerut"];

  return (
    <div className="space-y-8">
      {selectedViolation && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-900/95 p-6 backdrop-blur-xl">
          <div className="flex w-full max-w-4xl flex-col overflow-hidden rounded-[40px] bg-white shadow-2xl md:flex-row">
            <div className="relative flex bg-black md:w-2/3 items-center justify-center">
              {selectedViolation.img ? (
                <img src={selectedViolation.img} className="h-full w-full object-contain" alt="Violation Evidence" />
              ) : (
                <div className="space-y-4 text-center opacity-30">
                  <Camera className="mx-auto h-16 w-16 text-white" />
                  <p className="text-xs font-black uppercase tracking-widest text-white">Evidence unavailable</p>
                </div>
              )}
              <div className="absolute left-6 top-6 rounded-xl bg-primary/90 px-4 py-2 text-[10px] font-black uppercase tracking-widest text-white">
                Evidence Capture: {selectedViolation.id}
              </div>
            </div>

            <div className="flex flex-col justify-between p-10 md:w-1/3">
              <div className="space-y-8">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-2xl font-black uppercase tracking-tighter text-gray-800">Violation File</h3>
                    <p className="mt-1 text-[10px] font-black uppercase tracking-widest text-primary">E-Challan Portal</p>
                  </div>
                  <button onClick={() => setSelectedViolation(null)} className="rounded-full p-2 transition-colors hover:bg-gray-100">
                    <X className="h-6 w-6 text-gray-400" />
                  </button>
                </div>

                <div className="space-y-4">
                  {[
                    { label: "Vehicle No", value: selectedViolation.vehicle },
                    { label: "Incident Type", value: selectedViolation.type },
                    { label: "Location", value: selectedViolation.location },
                    { label: "Timestamp", value: selectedViolation.time },
                    { label: "Fine Amount", value: `Rs ${selectedViolation.fineAmount}` },
                  ].map((item) => (
                    <div key={item.label} className="border-b border-gray-50 pb-3">
                      <p className="mb-1 text-[8px] font-black uppercase tracking-widest text-gray-400">{item.label}</p>
                      <p className="text-sm font-black text-gray-800">{item.value}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3 pt-8">
                <button
                  onClick={() => handleDownloadChallan(selectedViolation)}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-4 text-[10px] font-black uppercase tracking-[0.2em] text-white shadow-lg shadow-primary/20 transition-all hover:bg-red-700"
                >
                  <Download className="h-4 w-4" />
                  Export Challan
                </button>
                <button className="w-full rounded-2xl bg-gray-50 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 transition-all hover:bg-gray-100">
                  Forward to RTO Hub
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-primary" />
            <span className="text-xs font-black uppercase tracking-[0.2em] text-primary">National Enforcement Grid</span>
          </div>
          <h2 className="text-3xl font-black uppercase tracking-tighter text-gray-800">Violation Archive</h2>
          <p className="mt-1 text-sm font-bold uppercase tracking-widest text-gray-400">AI automated penalty generation system</p>
        </div>
        <button className="rounded-2xl bg-primary px-6 py-2.5 text-[10px] font-black uppercase tracking-[0.2em] text-white shadow-lg shadow-primary/20 transition-all hover:bg-red-700">
          Review Queue
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Active Incidents", value: filteredViolations.length, color: "border-primary", icon: AlertTriangle },
          { label: "Fines Generated", value: filteredViolations.filter((item) => item.status === "Fine Generated").length, color: "border-success", icon: CheckCircle },
          { label: "Pending Review", value: filteredViolations.filter((item) => item.status === "Pending Review" || item.status === "Fine Pending").length, color: "border-warning", icon: Clock },
          { label: "Detection Accuracy", value: "99.4%", color: "border-gray-800", icon: ShieldAlert },
        ].map((stat) => (
          <div key={stat.label} className={`flex items-center gap-6 rounded-3xl border border-gray-100 border-l-4 ${stat.color} bg-white p-6 shadow-sm`}>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gray-50">
              <stat.icon className="h-6 w-6 text-gray-400" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">{stat.label}</span>
              <p className="mt-0.5 text-2xl font-black text-gray-800">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="overflow-hidden rounded-[32px] border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col items-center justify-between gap-4 border-b border-gray-50 bg-gray-50/50 p-6 lg:flex-row">
          <div className="flex w-full max-w-3xl flex-col gap-4 md:flex-row">
            <div className="flex flex-1 items-center rounded-xl border border-gray-100 bg-white px-4 py-3 shadow-sm transition-all focus-within:border-primary/30">
              <Search className="mr-3 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by vehicle number, case ID, or violation type..."
                className="w-full border-none bg-transparent text-xs font-bold text-gray-800 outline-none placeholder:text-gray-400"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
            <select
              className="cursor-pointer rounded-xl border border-gray-100 bg-white px-5 py-3 text-[10px] font-black uppercase tracking-widest text-gray-500 shadow-sm outline-none transition-all focus:border-primary/40"
              value={filterCity}
              onChange={(event) => setFilterCity(event.target.value as City | "All")}
            >
              {cities.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-2">
            <button className="rounded-xl border border-gray-100 bg-white p-3 text-gray-400 shadow-sm transition-colors hover:text-primary">
              <Download className="h-4 w-4" />
            </button>
            <button className="rounded-xl border border-gray-100 bg-white p-3 text-gray-400 shadow-sm transition-colors hover:text-primary">
              <Filter className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-gray-50/50 text-[9px] font-black uppercase tracking-[0.2em] text-gray-400">
                <th className="px-8 py-5">Evidence</th>
                <th className="px-8 py-5">Case ID</th>
                <th className="px-8 py-5">Incident Type</th>
                <th className="px-8 py-5">Vehicle</th>
                <th className="px-8 py-5">Regional Hub</th>
                <th className="px-8 py-5">Timestamp</th>
                <th className="px-8 py-5">Status</th>
                <th className="px-8 py-5 text-right">Open</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredViolations.map((item) => (
                <tr key={item.id} className="cursor-pointer transition-colors hover:bg-gray-50/50" onClick={() => setSelectedViolation(item)}>
                  <td className="px-8 py-5">
                    <div className="flex h-9 w-14 items-center justify-center overflow-hidden rounded-lg border border-gray-100 bg-gray-900">
                      {item.img ? (
                        <img src={item.img} className="h-full w-full object-cover grayscale opacity-60" alt="Violation evidence" />
                      ) : (
                        <Camera className="h-4 w-4 text-white/20" />
                      )}
                    </div>
                  </td>
                  <td className="px-8 py-5 font-mono text-[11px] font-black text-gray-800">{item.id}</td>
                  <td className="px-8 py-5 text-xs font-black uppercase tracking-tight text-gray-600">{item.type}</td>
                  <td className="px-8 py-5">
                    <span className="rounded-lg border border-primary/10 bg-primary/5 px-3 py-1.5 font-mono text-[11px] font-black text-primary shadow-sm">
                      {item.vehicle}
                    </span>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-3 w-3 text-primary" />
                      <span className="text-[11px] font-black uppercase tracking-widest text-gray-600">{item.city}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5 font-mono text-[11px] font-bold uppercase text-gray-400">{item.time}</td>
                  <td className="px-8 py-5">
                    <div
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[9px] font-black uppercase tracking-widest ${
                        item.status === "Fine Generated"
                          ? "border border-green-100 bg-green-50 text-green-700"
                          : item.status === "Pending Review" || item.status === "Fine Pending"
                            ? "border border-orange-100 bg-orange-50 text-orange-700"
                            : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {item.status === "Fine Generated" ? <CheckCircle className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                      {item.status}
                    </div>
                  </td>
                  <td className="px-8 py-5 text-right">
                    <button
                      onClick={(event) => {
                        event.stopPropagation();
                        setSelectedViolation(item);
                      }}
                      className="rounded-xl p-2.5 text-gray-400 transition-all hover:border-gray-700 hover:bg-gray-800 hover:text-white"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ViolationsPage;
