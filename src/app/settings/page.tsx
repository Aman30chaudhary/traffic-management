"use client";

import React, { useState } from "react";
import { Bell, Cpu, Monitor, Save, Settings, Shield, User } from "lucide-react";
import { useAppContext } from "@/context/AppContext";

const SettingsPage = () => {
  const { currentCity, role, availableRoles, setRole, adminUsers, isDemoMode, setDemoMode } = useAppContext();
  const [activeTab, setActiveTab] = useState("system");

  const tabs = [
    { id: "system", label: "System", icon: Cpu },
    { id: "profile", label: "Admin Profile", icon: User },
    { id: "alerts", label: "Notifications", icon: Bell },
    { id: "security", label: "Security", icon: Shield },
    { id: "display", label: "Display", icon: Monitor },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <Settings className="h-5 w-5 text-primary" />
            <span className="text-xs font-black uppercase tracking-[0.2em] text-primary">Platform Configuration</span>
          </div>
          <h2 className="text-3xl font-black uppercase tracking-tighter text-gray-800">System Preferences</h2>
          <p className="mt-1 text-sm font-bold uppercase tracking-widest text-gray-400">
            Operational policy, user access, notifications, and presentation rules
          </p>
        </div>
        <button className="rounded-2xl bg-primary px-8 py-3 text-[10px] font-black uppercase tracking-[0.2em] text-white shadow-lg shadow-primary/20 transition-all hover:bg-red-700">
          <span className="inline-flex items-center gap-2">
            <Save className="h-4 w-4" />
            Save Preferences
          </span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-3">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex w-full items-center gap-4 rounded-2xl p-5 text-left transition-all ${
                activeTab === tab.id
                  ? "bg-primary text-white shadow-lg shadow-primary/20"
                  : "border border-gray-100 bg-white text-gray-500 shadow-sm hover:bg-gray-50"
              }`}
            >
              <tab.icon className="h-5 w-5" />
              <span className="text-xs font-black uppercase tracking-widest">{tab.label}</span>
            </button>
          ))}
        </div>

        <div className="rounded-[36px] border border-gray-100 bg-white p-8 shadow-sm lg:col-span-9">
          {activeTab === "system" && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
                <div className="rounded-3xl border border-gray-100 bg-gray-50 p-6">
                  <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Primary node</p>
                  <p className="mt-2 text-xl font-black text-gray-800">{currentCity}</p>
                  <p className="mt-3 text-xs font-bold leading-relaxed text-gray-500">
                    This command center is currently aligned to the {currentCity} regional operations cluster with mirrored audit storage and
                    incident playback enabled.
                  </p>
                </div>
                <div className="rounded-3xl border border-gray-100 bg-gray-50 p-6">
                  <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Demo mode</p>
                  <div className="mt-3 flex items-center justify-between">
                    <div>
                      <p className="text-lg font-black text-gray-800">{isDemoMode ? "Enabled" : "Disabled"}</p>
                      <p className="mt-2 text-xs font-bold text-gray-500">Simulates city traffic, incidents, emergency routes, and live alerts.</p>
                    </div>
                    <button
                      onClick={() => setDemoMode(!isDemoMode)}
                      className={`rounded-2xl px-5 py-3 text-[10px] font-black uppercase tracking-[0.2em] ${
                        isDemoMode ? "bg-primary text-white" : "border border-gray-100 bg-white text-gray-500"
                      }`}
                    >
                      {isDemoMode ? "Running" : "Start"}
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {[
                  { label: "Evidence retention", value: "180 days" },
                  { label: "ANPR confidence floor", value: "0.88" },
                  { label: "Incident escalation", value: "3 minutes" },
                ].map((item) => (
                  <div key={item.label} className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">{item.label}</p>
                    <p className="mt-2 text-lg font-black text-gray-800">{item.value}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "profile" && (
            <div className="space-y-8">
              <div className="rounded-[32px] border border-gray-100 bg-gray-50 p-8">
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Active command role</p>
                <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-2">
                  <div>
                    <p className="text-2xl font-black text-gray-800">{role}</p>
                    <p className="mt-2 text-xs font-bold text-gray-500">Live privilege profile used for demo actions and protocol escalations.</p>
                  </div>
                  <select
                    value={role}
                    onChange={(event) => setRole(event.target.value as typeof role)}
                    className="rounded-2xl border border-gray-100 bg-white px-4 py-4 text-sm font-black text-gray-700 outline-none transition-all focus:border-primary/30"
                  >
                    {availableRoles.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {adminUsers.map((user) => (
                  <div key={user.id} className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-black text-gray-800">{user.name}</p>
                        <p className="mt-1 text-[10px] font-black uppercase tracking-widest text-primary">{user.role}</p>
                      </div>
                      <span className="rounded-lg bg-gray-50 px-3 py-1 text-[9px] font-black uppercase tracking-widest text-gray-500">
                        {user.status}
                      </span>
                    </div>
                    <p className="mt-4 text-xs font-bold text-gray-500">
                      {user.city} command network • clearance {user.clearance}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "alerts" && (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {[
                "Accident escalation to city admin",
                "Emergency route priority push",
                "SMS placeholder gateway",
                "Daily report digest email",
                "Violation evidence browser notification",
                "Night shift command summary",
              ].map((item, index) => (
                <div key={item} className="rounded-3xl border border-gray-100 bg-gray-50 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-black text-gray-800">{item}</p>
                      <p className="mt-2 text-xs font-bold text-gray-500">Configured for realistic demo dispatch and operator acknowledgement.</p>
                    </div>
                    <div className={`rounded-2xl px-4 py-2 text-[10px] font-black uppercase tracking-widest ${index % 2 === 0 ? "bg-primary text-white" : "bg-white text-gray-500 border border-gray-100"}`}>
                      {index % 2 === 0 ? "On" : "Standby"}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === "security" && (
            <div className="space-y-6">
              {[
                { label: "JWT session rotation", value: "15 min access / 7 day refresh" },
                { label: "RBAC policy", value: "Five-role smart city command hierarchy active" },
                { label: "Audit logging", value: "Command events, camera actions, and report exports persisted" },
                { label: "Rate limits", value: "200 requests per minute per IP on operational APIs" },
              ].map((item) => (
                <div key={item.label} className="rounded-3xl border border-gray-100 bg-gray-50 p-6">
                  <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">{item.label}</p>
                  <p className="mt-2 text-sm font-black text-gray-800">{item.value}</p>
                </div>
              ))}
            </div>
          )}

          {activeTab === "display" && (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {[
                { title: "Control room theme", description: "Dark tactical map boards, light briefing surfaces, red emergency accents." },
                { title: "Dashboard cadence", description: "3.5 second live simulation intervals with rolling alert and KPI refresh." },
                { title: "Camera wall density", description: "Grid tuned for 50+ active cameras and modal evidence playback." },
                { title: "Presentation mode", description: "Supports reviewer demos, seeded data packs, and always-populated visual states." },
              ].map((item) => (
                <div key={item.title} className="rounded-3xl border border-gray-100 bg-gray-50 p-6">
                  <p className="text-sm font-black text-gray-800">{item.title}</p>
                  <p className="mt-3 text-xs font-bold leading-relaxed text-gray-500">{item.description}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
