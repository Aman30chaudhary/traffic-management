"use client";

import React, { useMemo, useState } from "react";
import { BarChart3, Calendar, Download, FileText, Filter, ShieldAlert } from "lucide-react";
import { useAppContext } from "@/context/AppContext";

const ReportsPage = () => {
  const { currentCity, reports, accidents, violations, challans, emergencyEvents, aiInsights } = useAppContext();
  const [dateRange, setDateRange] = useState("Last 7 Days");
  const [activeType, setActiveType] = useState<"All" | "Traffic" | "Enforcement" | "Accident" | "Emergency" | "System">("All");

  const filteredReports = useMemo(
    () => reports.filter((report) => report.city === currentCity && (activeType === "All" || report.type === activeType)),
    [activeType, currentCity, reports]
  );

  const exportSummary = () => {
    const lines = [
      `Smart City Traffic Report - ${currentCity}`,
      `Range: ${dateRange}`,
      `Violations: ${violations.filter((item) => item.city === currentCity).length}`,
      `Challans: ${challans.filter((item) => item.city === currentCity).length}`,
      `Accidents: ${accidents.filter((item) => item.city === currentCity).length}`,
      `Emergency Events: ${emergencyEvents.filter((item) => item.city === currentCity).length}`,
      "",
      ...aiInsights.map((item) => `${item.label}: ${item.value} (${item.detail})`),
    ].join("\n");

    const blob = new Blob([lines], { type: "text/plain;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${currentCity.toLowerCase()}-summary-report.txt`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            <span className="text-xs font-black uppercase tracking-[0.2em] text-primary">Central Reporting Vault</span>
          </div>
          <h2 className="text-3xl font-black uppercase tracking-tighter text-gray-800">Intelligence Reports</h2>
          <p className="mt-1 text-sm font-bold uppercase tracking-widest text-gray-400">
            Export-ready traffic, violation, accident, and emergency briefings
          </p>
        </div>

        <button
          onClick={exportSummary}
          className="rounded-2xl bg-primary px-6 py-2.5 text-[10px] font-black uppercase tracking-[0.2em] text-white shadow-lg shadow-primary/20 transition-all hover:bg-red-700"
        >
          Export City Brief
        </button>
      </div>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
        <div className="rounded-[32px] border border-gray-100 bg-white p-8 shadow-sm">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/5 text-primary">
            <Calendar className="h-6 w-6" />
          </div>
          <p className="text-sm font-black uppercase text-gray-800">Reporting Window</p>
          <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-gray-400">Historical analytics scope</p>
          <select
            value={dateRange}
            onChange={(event) => setDateRange(event.target.value)}
            className="mt-5 w-full rounded-2xl border border-gray-100 bg-gray-50 px-4 py-3 text-xs font-black text-gray-700 outline-none transition-all focus:border-primary/30"
          >
            <option>Today</option>
            <option>Last 24 Hours</option>
            <option>Last 7 Days</option>
            <option>Last 30 Days</option>
          </select>
        </div>

        <div className="rounded-[32px] border border-gray-100 bg-white p-8 shadow-sm">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <Filter className="h-6 w-6" />
          </div>
          <p className="text-sm font-black uppercase text-gray-800">Report Classes</p>
          <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-gray-400">Filter generated packs</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {["All", "Traffic", "Enforcement", "Accident", "Emergency", "System"].map((item) => (
              <button
                key={item}
                onClick={() => setActiveType(item as typeof activeType)}
                className={`rounded-xl px-4 py-2 text-[9px] font-black uppercase tracking-widest transition-all ${
                  activeType === item ? "bg-primary text-white" : "border border-gray-100 bg-gray-50 text-gray-500 hover:text-gray-800"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-[32px] border border-gray-100 bg-white p-8 shadow-sm">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-green-50 text-green-600">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <p className="text-sm font-black uppercase text-gray-800">{currentCity} Summary</p>
          <div className="mt-5 space-y-3">
            {[
              `Violations archived: ${violations.filter((item) => item.city === currentCity).length}`,
              `Challans published: ${challans.filter((item) => item.city === currentCity).length}`,
              `Accident dockets: ${accidents.filter((item) => item.city === currentCity).length}`,
            ].map((line) => (
              <div key={line} className="rounded-2xl border border-gray-100 bg-gray-50 px-4 py-3 text-[10px] font-black uppercase tracking-widest text-gray-600">
                {line}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8 rounded-[40px] border border-gray-100 bg-white shadow-sm">
          <div className="border-b border-gray-50 bg-gray-50/60 px-8 py-6">
            <h3 className="text-xs font-black uppercase tracking-widest text-gray-800">Generated Report Library</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="text-[9px] font-black uppercase tracking-[0.2em] text-gray-400">
                  <th className="px-8 py-5">Report ID</th>
                  <th className="px-8 py-5">Title</th>
                  <th className="px-8 py-5">Date</th>
                  <th className="px-8 py-5">Type</th>
                  <th className="px-8 py-5">Status</th>
                  <th className="px-8 py-5 text-right">Export</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredReports.map((report) => (
                  <tr key={report.id} className="transition-colors hover:bg-gray-50/60">
                    <td className="px-8 py-5 font-mono text-[11px] font-black text-gray-800">{report.id}</td>
                    <td className="px-8 py-5">
                      <p className="text-sm font-black text-gray-700">{report.name}</p>
                      <p className="mt-1 text-[10px] font-bold text-gray-400">{report.summary}</p>
                    </td>
                    <td className="px-8 py-5 text-[11px] font-bold uppercase text-gray-400">{report.date}</td>
                    <td className="px-8 py-5">
                      <span className="rounded-lg bg-primary/5 px-3 py-1 text-[9px] font-black uppercase tracking-widest text-primary">
                        {report.type}
                      </span>
                    </td>
                    <td className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-gray-600">{report.status}</td>
                    <td className="px-8 py-5 text-right">
                      <button
                        onClick={exportSummary}
                        className="rounded-xl border border-gray-100 bg-white p-3 text-gray-400 shadow-sm transition-all hover:border-primary/20 hover:text-primary"
                      >
                        <Download className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-8 lg:col-span-4">
          <div className="rounded-[32px] border border-gray-100 bg-white p-8 shadow-sm">
            <div className="mb-6 flex items-center gap-3">
              <BarChart3 className="h-5 w-5 text-primary" />
              <h3 className="text-sm font-black uppercase tracking-widest text-gray-800">AI Briefing</h3>
            </div>
            <div className="space-y-4">
              {aiInsights.map((insight) => (
                <div key={insight.label} className="rounded-2xl border border-gray-100 bg-gray-50 p-4">
                  <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">{insight.label}</p>
                  <p className="mt-1 text-sm font-black text-gray-800">{insight.value}</p>
                  <p className="mt-2 text-xs font-bold leading-relaxed text-gray-500">{insight.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;
