"use client";

import React from 'react';
import { useAppContext } from '@/context/AppContext';
import { Terminal, ShieldAlert, Activity, FileText } from 'lucide-react';

const ActivityLog = () => {
  const { activityLogs, currentCity } = useAppContext();

  return (
    <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden flex flex-col h-full">
      <div className="p-6 border-b border-gray-50 bg-gray-50/50 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
            <Terminal className="w-4 h-4" />
          </div>
          <h3 className="text-sm font-black text-gray-800 tracking-tight uppercase">Admin Activity Log</h3>
        </div>
        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-green-50 text-green-600 border border-green-100">
          <div className="w-1.5 h-1.5 rounded-full bg-green-600 animate-pulse" />
          <span className="text-[10px] font-black uppercase tracking-widest">Real-time</span>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-6 space-y-4 font-mono scrollbar-hide">
        {activityLogs.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center opacity-30 space-y-3">
            <Activity className="w-10 h-10 text-gray-300" />
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Audit stream reconnecting...</p>
          </div>
        ) : (
          activityLogs.map((log) => (
            <div key={log.id} className="flex gap-4 group animate-in slide-in-from-left-2 duration-300">
              <span className="text-[10px] text-gray-400 font-bold whitespace-nowrap mt-0.5">[{log.time}]</span>
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] font-black uppercase tracking-widest ${
                    log.type === 'alert' ? 'text-primary' : 
                    log.type === 'admin' ? 'text-secondary' : 
                    'text-gray-500'
                  }`}>
                    {log.type}
                  </span>
                  {log.type === 'alert' && <ShieldAlert className="w-3 h-3 text-primary animate-pulse" />}
                </div>
                <p className="text-xs text-gray-600 leading-relaxed font-bold group-hover:text-gray-900 transition-colors">
                  {log.message}
                </p>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="p-4 border-t border-gray-50 bg-gray-50/30 text-[9px] font-black text-gray-400 flex justify-between uppercase tracking-widest">
        <span>Node: {currentCity} Hub</span>
        <span>Secure Stream</span>
      </div>
    </div>
  );
};

export default ActivityLog;
