"use client";

import React from 'react';
import { AlertCircle, TriangleAlert, Volume2, ShieldAlert, ChevronRight } from 'lucide-react';
import { useAppContext } from '@/context/AppContext';

const AlertPanel = () => {
  const { notifications } = useAppContext();
  
  const latestAlert = notifications.find(n => n.type === 'error' || n.type === 'warning');

  if (!latestAlert) return null;

  const isCritical = latestAlert.type === 'error';

  return (
    <div 
      className={`bg-white p-6 rounded-3xl border-2 flex items-center justify-between relative overflow-hidden transition-all duration-500 shadow-sm ${
        isCritical ? 'border-primary/20 bg-red-50/50' : 'border-warning/20 bg-orange-50/50'
      }`}
    >
      <div className="flex items-center gap-6 relative z-10">
        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center border-2 transition-all duration-500 ${
          isCritical ? 'bg-primary text-white border-primary shadow-lg shadow-primary/20 pulse-red-soft' : 'bg-warning text-white border-warning shadow-lg shadow-warning/20'
        }`}>
          {isCritical ? (
            <ShieldAlert className="w-8 h-8" />
          ) : (
            <TriangleAlert className="w-8 h-8" />
          )}
        </div>
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h3 className={`font-black text-xs tracking-[0.2em] uppercase ${isCritical ? 'text-primary' : 'text-warning'}`}>
              {isCritical ? 'Emergency Alert' : 'System Warning'}
            </h3>
            <div className="h-1 w-1 rounded-full bg-gray-300" />
            <span className="text-[10px] font-mono text-gray-400 font-bold uppercase tracking-widest">{latestAlert.city} • {latestAlert.time}</span>
          </div>
          <p className="text-gray-800 text-xl font-black tracking-tighter uppercase">{latestAlert.message}</p>
        </div>
      </div>

      <div className="flex items-center gap-4 relative z-10">
        <button className="p-4 rounded-2xl bg-white border border-gray-100 hover:border-primary/20 transition-all text-gray-400 hover:text-primary shadow-sm">
          <Volume2 className="w-5 h-5" />
        </button>
        <button className={`px-8 py-4 rounded-2xl text-white text-[10px] font-black tracking-[0.2em] uppercase transition-all shadow-md flex items-center gap-2 group ${
          isCritical ? 'bg-primary hover:bg-red-700 shadow-primary/20' : 'bg-warning hover:bg-orange-600 shadow-warning/20'
        }`}>
          Take Action
          <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
        </button>
      </div>
    </div>
  );
};

export default AlertPanel;
