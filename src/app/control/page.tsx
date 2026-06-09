"use client";

import React, { useState } from 'react';
import { 
  Terminal, ShieldAlert, Power, RotateCcw, 
  Settings, Sliders, Zap, AlertTriangle,
  Play, Pause, Save, Activity, User
} from 'lucide-react';
import { useAppContext } from '@/context/AppContext';

const ControlPanelPage = () => {
  const { currentCity, isEmergencyMode, toggleEmergencyMode, addNotification, role, setRole, activityLogs, adminUsers, availableRoles } = useAppContext();
  const [shift, setShift] = useState('Morning (06:00 - 14:00)');

  const handleShiftChange = (e: any) => {
    setShift(e.target.value);
    addNotification('info', `System shift updated to: ${e.target.value}`);
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex justify-between items-end">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Terminal className="w-5 h-5 text-primary" />
            <span className="text-xs font-black text-primary uppercase tracking-[0.2em]">Central Command Authority</span>
          </div>
          <h2 className="text-3xl font-black tracking-tighter text-gray-800 uppercase">System Control Center</h2>
          <p className="text-gray-400 font-bold text-sm mt-1 uppercase tracking-widest">Protocol Override & Grid Management</p>
        </div>
        
        <div className="flex gap-4">
           <div className="bg-white px-5 py-2.5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-3">
             <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
             <span className="text-[10px] font-black text-gray-600 uppercase tracking-widest">Grid Sync: 100%</span>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Role & Shift */}
        <div className="space-y-8">
          <div className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm space-y-6">
            <div className="flex items-center gap-3">
               <User className="w-5 h-5 text-primary" />
               <h3 className="text-sm font-black text-gray-800 uppercase tracking-widest">Identity & Access</h3>
            </div>
            <div className="space-y-4">
               <div>
                  <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1 mb-2 block">Active Duty Role</label>
                  <select 
                    value={role}
                    onChange={(e) => setRole(e.target.value as any)}
                    className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-3.5 text-xs font-black text-gray-700 outline-none focus:border-primary/30 transition-all cursor-pointer"
                  >
                    {availableRoles.map((item) => (
                      <option key={item} value={item}>{item}</option>
                    ))}
                  </select>
               </div>
               <div>
                  <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1 mb-2 block">Current Shift</label>
                  <select 
                    value={shift}
                    onChange={handleShiftChange}
                    className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-3.5 text-xs font-black text-gray-700 outline-none focus:border-primary/30 transition-all cursor-pointer"
                  >
                    <option>Morning (06:00 - 14:00)</option>
                    <option>Evening (14:00 - 22:00)</option>
                    <option>Night (22:00 - 06:00)</option>
                  </select>
               </div>
            </div>
          </div>

          <div className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm space-y-6">
            <div className="flex items-center gap-3">
               <ShieldAlert className="w-5 h-5 text-primary" />
               <h3 className="text-sm font-black text-gray-800 uppercase tracking-widest">Active Administrators</h3>
            </div>
            <div className="space-y-4">
               {adminUsers.slice(0, 5).map(admin => (
                 <div key={admin.id} className="flex items-center justify-between p-4 rounded-2xl bg-gray-50 border border-gray-100">
                    <div className="flex items-center gap-3">
                       <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-black text-[10px]">
                          {admin.name[0]}
                       </div>
                       <div>
                          <p className="text-[10px] font-black text-gray-800 uppercase">{admin.name}</p>
                          <p className="text-[8px] font-bold text-gray-400 uppercase">{admin.role}</p>
                       </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                       <div className="w-1.5 h-1.5 rounded-full bg-success" />
                       <span className="text-[8px] font-black text-success uppercase">{admin.status}</span>
                    </div>
                 </div>
               ))}
            </div>
          </div>
        </div>

        {/* Middle Column: Grid Controls */}
        <div className="lg:col-span-2 space-y-8">
           <div className="bg-white p-8 rounded-[40px] border border-gray-100 shadow-sm">
              <div className="flex items-center justify-between mb-8">
                 <div className="flex items-center gap-3">
                    <Zap className="w-6 h-6 text-primary" />
                    <h3 className="text-lg font-black text-gray-800 uppercase tracking-tighter">Protocol Overrides</h3>
                 </div>
                 <div className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border ${isEmergencyMode ? 'bg-red-50 border-primary/20 text-primary animate-pulse' : 'bg-green-50 border-green-200 text-green-700'}`}>
                    {isEmergencyMode ? 'EMERGENCY PROTOCOL ENGAGED' : 'NORMAL GRID STATUS'}
                 </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div className={`p-8 rounded-[32px] border-2 transition-all ${isEmergencyMode ? 'bg-primary border-primary shadow-2xl shadow-primary/20' : 'bg-gray-50 border-gray-100'}`}>
                    <div className="flex items-center gap-4 mb-4">
                       <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${isEmergencyMode ? 'bg-white text-primary' : 'bg-primary text-white'}`}>
                          <ShieldAlert className="w-6 h-6" />
                       </div>
                       <div>
                          <h4 className={`text-sm font-black uppercase tracking-tight ${isEmergencyMode ? 'text-white' : 'text-gray-800'}`}>Global Emergency Mode</h4>
                          <p className={`text-[10px] font-bold ${isEmergencyMode ? 'text-white/70' : 'text-gray-400'}`}>Forces all city signals to GREEN</p>
                       </div>
                    </div>
                    <button 
                      onClick={toggleEmergencyMode}
                      className={`w-full py-4 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] transition-all ${
                        isEmergencyMode 
                          ? 'bg-white text-primary shadow-xl' 
                          : 'bg-primary text-white hover:bg-red-700'
                      }`}
                    >
                       {isEmergencyMode ? 'DEACTIVATE EMERGENCY' : 'ENGAGE EMERGENCY'}
                    </button>
                 </div>

                 <div className="p-8 rounded-[32px] bg-gray-50 border-2 border-gray-100 hover:border-primary/20 transition-all">
                    <div className="flex items-center gap-4 mb-4">
                       <div className="w-12 h-12 rounded-2xl bg-secondary text-white flex items-center justify-center">
                          <Activity className="w-6 h-6" />
                       </div>
                       <div>
                          <h4 className="text-sm font-black text-gray-800 uppercase tracking-tight">AI Optimization Loop</h4>
                          <p className="text-[10px] text-gray-400 font-bold uppercase">Dynamic timer calculation</p>
                       </div>
                    </div>
                    <button className="w-full py-4 rounded-2xl bg-secondary text-white font-black text-[10px] uppercase tracking-[0.2em] hover:bg-blue-700 transition-all">
                       RE-SYNC AI AGENTS
                    </button>
                 </div>
              </div>

              <div className="mt-8 p-6 bg-gray-50/50 rounded-3xl border border-gray-100 flex items-center justify-between">
                 <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-white border border-gray-100 flex items-center justify-center text-primary">
                       <Zap className="w-5 h-5" />
                    </div>
                    <div>
                       <p className="text-[10px] font-black text-gray-800 uppercase">Signal Synchronization</p>
                       <p className="text-[9px] font-bold text-gray-400 uppercase">Connected to 142 Signal Controllers</p>
                    </div>
                 </div>
                 <div className="flex gap-2">
                    <button className="px-5 py-2.5 rounded-xl bg-white border border-gray-100 text-[9px] font-black text-gray-500 uppercase tracking-widest hover:text-primary transition-all">
                       Diagnostic Run
                    </button>
                 </div>
              </div>
           </div>

           <div className="bg-white rounded-[40px] border border-gray-100 shadow-sm overflow-hidden h-[400px] flex flex-col">
              <div className="p-6 border-b border-gray-50 bg-gray-50/50 flex items-center justify-between">
                 <div className="flex items-center gap-3">
                    <Terminal className="w-5 h-5 text-primary" />
                    <h3 className="text-sm font-black text-gray-800 uppercase tracking-widest">Protocol Audit Log</h3>
                 </div>
                 <button className="text-[9px] font-black text-primary uppercase hover:underline">Download Audit Trail</button>
              </div>
              <div className="flex-1 overflow-y-auto p-6 space-y-4 font-mono">
                 {activityLogs.map((log: any, i: number) => (
                    <div key={log.id} className="flex gap-4 group animate-in slide-in-from-left duration-300">
                       <span className="text-[10px] text-gray-400 font-bold whitespace-nowrap">[{log.time}]</span>
                       <p className="text-[11px] font-bold text-gray-600 group-hover:text-gray-900 transition-colors uppercase">
                          {log.message}
                       </p>
                    </div>
                 ))}
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default ControlPanelPage;
