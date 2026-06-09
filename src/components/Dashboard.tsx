"use client";

import React from 'react';
import AnalyticsCards from './AnalyticsCards';
import VideoFeed from './VideoFeed';
import SignalControl from './SignalControl';
import AlertPanel from './AlertPanel';
import GraphSection from './GraphSection';
import ActivityLog from './ActivityLog';
import RoadStatusPanel from './RoadStatusPanel';
import { useAppContext } from '@/context/AppContext';
import { 
  MapPin, 
  ArrowRight, 
  ShieldAlert, 
  Zap, 
  Activity, 
  BarChart, 
  PieChart as PieChartIcon, 
  TrendingUp, 
  Clock,
  Mic
} from 'lucide-react';
import { 
  BarChart as ReBarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';

const Dashboard = () => {
  const { 
    currentCity, 
    citiesData, 
    isEmergencyMode, 
    vehicleCounts, 
    prediction, 
    optimizationLogs,
    isDemoMode,
    setDemoMode,
    role,
    canManageSignals,
    addNotification,
    toggleEmergencyMode
  } = useAppContext();

  const pieData = [
    { name: 'Cars', value: vehicleCounts.car },
    { name: 'Bikes', value: vehicleCounts.motorcycle },
    { name: 'Buses', value: vehicleCounts.bus },
    { name: 'Trucks', value: vehicleCounts.truck },
  ].filter(d => d.value > 0);

  const COLORS = ['#d32f2f', '#1976d2', '#388e3c', '#fbc02d'];

  // Voice Command Simulation
  const handleVoiceCommand = () => {
    if (!('webkitSpeechRecognition' in window)) {
      addNotification('warning', 'Voice commands not supported in this browser.');
      return;
    }
    
    addNotification('info', 'Listening for Command: "Activate Emergency" or "Turn Green"');
    // Simplified simulation of voice command activation
    setTimeout(() => {
      if (canManageSignals) {
        toggleEmergencyMode();
      } else {
        addNotification('error', `Voice command restricted for ${role}.`);
      }
    }, 2000);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <ShieldAlert className="w-5 h-5 text-primary" />
            <span className="text-xs font-black text-primary uppercase tracking-[0.2em]">National Command Authority</span>
          </div>
          <h2 className="text-3xl font-black tracking-tighter text-gray-800 uppercase">
            {currentCity} Smart Traffic Dashboard
          </h2>
          <p className="text-gray-400 font-bold text-sm mt-1 uppercase tracking-widest">
            Traffic Management & AI Enforcement System (TMAES)
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button 
            onClick={handleVoiceCommand}
            className="bg-white p-3 rounded-2xl border border-gray-100 shadow-sm text-primary hover:bg-primary hover:text-white transition-all group"
            title="Voice Commands"
          >
            <Mic className="w-5 h-5 group-hover:scale-110 transition-transform" />
          </button>
          
          <button 
            onClick={() => setDemoMode(!isDemoMode)}
            className={`px-6 py-2.5 rounded-2xl flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] transition-all shadow-lg ${
              isDemoMode 
                ? 'bg-orange-500 text-white shadow-orange-500/20' 
                : 'bg-white text-gray-600 border border-gray-100'
            }`}
          >
            <TrendingUp className={`w-4 h-4 ${isDemoMode ? 'animate-bounce' : ''}`} />
            {isDemoMode ? 'Demo Mode Active' : 'Start Demo Mode'}
          </button>

          <div className="bg-white px-5 py-2.5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-3">
            <div className={`w-2 h-2 rounded-full ${isEmergencyMode ? 'bg-primary animate-pulse' : 'bg-success animate-pulse'}`} />
            <span className="text-[10px] font-black text-gray-600 uppercase tracking-widest">
              {isEmergencyMode ? 'Emergency Mode Active' : 'System Operational'}
            </span>
          </div>
        </div>
      </div>

      {/* Top Analytics Row */}
      <AnalyticsCards />

      {/* AI Prediction & Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary" />
              <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">AI Traffic Prediction</span>
            </div>
            <div className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${
              prediction === 'HIGH' ? 'bg-red-50 text-primary' : 
              prediction === 'MEDIUM' ? 'bg-blue-50 text-blue-600' : 
              'bg-green-50 text-green-600'
            }`}>
              {prediction}
            </div>
          </div>
          <p className="text-sm font-bold text-gray-600 leading-relaxed mb-4">
            Based on current flow, expected traffic level for the next 15 minutes is <span className="text-primary font-black">{prediction}</span>.
          </p>
          <div className="w-full h-2 bg-gray-50 rounded-full overflow-hidden">
             <div className={`h-full transition-all duration-1000 ${
               prediction === 'HIGH' ? 'bg-primary w-full' : 
               prediction === 'MEDIUM' ? 'bg-blue-500 w-2/3' : 
               'bg-success w-1/3'
             }`} />
          </div>
        </div>

        <div className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm flex flex-col items-center">
          <div className="flex items-center gap-2 w-full mb-2">
            <PieChartIcon className="w-4 h-4 text-primary" />
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Vehicle Composition</span>
          </div>
          <div className="h-32 w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0} initialDimension={{ width: 320, height: 180 }}>
              <PieChart>
                <Pie
                  data={pieData.length > 0 ? pieData : [{ name: 'None', value: 1 }]}
                  innerRadius={30}
                  outerRadius={50}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                  {pieData.length === 0 && <Cell fill="#f3f4f6" />}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-4 w-full mt-2">
            {pieData.map((d, i) => (
              <div key={d.name} className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                <span className="text-[9px] font-black text-gray-600 uppercase">{d.name}: {d.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm overflow-hidden flex flex-col">
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-4 h-4 text-primary" />
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Signal Optimization History</span>
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto pr-2 custom-scrollbar">
            {optimizationLogs.length === 0 ? (
              <p className="text-[10px] font-bold text-gray-300 uppercase text-center mt-8 tracking-widest">AI protocol cache warming...</p>
            ) : (
              optimizationLogs.slice().reverse().map((log, i) => (
                <div key={i} className="flex gap-3 animate-in slide-in-from-left duration-300">
                  <span className="text-[9px] font-mono font-black text-primary mt-0.5">[{log.time}]</span>
                  <p className="text-[10px] font-bold text-gray-600 leading-tight uppercase tracking-tight">{log.event}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Main Control Center Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Feed & Road Status */}
        <div className="lg:col-span-8 space-y-8">
          <VideoFeed />
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
             <RoadStatusPanel />
             <ActivityLog />
          </div>
          
          {/* City Stats Table Summary */}
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-50 bg-gray-50/50 flex justify-between items-center">
              <div className="flex items-center gap-3">
                 <Activity className="w-4 h-4 text-primary" />
                 <h3 className="text-xs font-black text-gray-800 uppercase tracking-widest">Regional Hub Performance</h3>
              </div>
              <button className="text-[10px] font-black text-primary uppercase flex items-center gap-1 hover:underline">
                Global Network Map <ArrowRight className="w-3 h-3" />
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="text-[10px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-50">
                    <th className="px-8 py-4">Node Location</th>
                    <th className="px-8 py-4">Saturation Index</th>
                    <th className="px-8 py-4">Violation Volume</th>
                    <th className="px-8 py-4">Grid Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {Object.entries(citiesData).map(([city, data]) => (
                    <tr key={city} className={`hover:bg-gray-50/50 transition-colors ${city === currentCity ? 'bg-primary/[0.02]' : ''}`}>
                      <td className="px-8 py-4">
                         <div className="flex flex-col">
                            <span className="font-black text-gray-800 uppercase text-xs">{city} Hub</span>
                            <span className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">Active Node</span>
                         </div>
                      </td>
                      <td className="px-8 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex-1 h-1.5 w-24 bg-gray-100 rounded-full overflow-hidden">
                            <div className={`h-full rounded-full transition-all duration-1000 ${data.trafficDensity > 70 ? 'bg-primary' : data.trafficDensity > 40 ? 'bg-warning' : 'bg-success'}`} style={{ width: `${data.trafficDensity}%` }} />
                          </div>
                          <span className="font-black text-gray-600 font-mono text-xs">{Math.round(data.trafficDensity)}%</span>
                        </div>
                      </td>
                      <td className="px-8 py-4">
                         <span className="font-black text-gray-800 font-mono text-xs">{data.violations}</span>
                         <span className="text-[10px] text-gray-400 font-bold uppercase ml-2 tracking-widest">Det.</span>
                      </td>
                      <td className="px-8 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest ${data.trafficDensity > 80 ? 'bg-red-50 text-primary border border-primary/10' : 'bg-green-50 text-green-700 border border-green-100'}`}>
                          <div className={`w-1 h-1 rounded-full ${data.trafficDensity > 80 ? 'bg-primary animate-pulse' : 'bg-green-600'}`} />
                          {data.trafficDensity > 80 ? 'Critical' : 'Operational'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column: Signal & Status */}
        <div className="lg:col-span-4 flex flex-col gap-8">
          <div className="h-[400px]">
            <SignalControl />
          </div>
          <div className="h-[300px]">
            <GraphSection />
          </div>
          
          {/* Quick Actions Panel */}
          <div className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm space-y-6">
             <div className="flex items-center gap-3">
                <Zap className="w-5 h-5 text-primary" />
                <h3 className="text-sm font-black text-gray-800 uppercase tracking-widest">System Protocol</h3>
             </div>
             <div className="space-y-3">
                <button 
                  onClick={() => canManageSignals ? toggleEmergencyMode() : addNotification('error', `Command access required. Active role: ${role}.`)}
                  className="w-full py-4 rounded-2xl bg-primary text-white text-[10px] font-black uppercase tracking-[0.2em] shadow-lg shadow-primary/20 hover:bg-red-700 transition-all"
                >
                   {isEmergencyMode ? 'Deactivate Override' : 'Force Grid Optimization'}
                </button>
                <button className="w-full py-4 rounded-2xl bg-gray-50 border border-gray-100 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 hover:bg-white hover:border-primary/20 transition-all">
                   Manual Override Auth
                </button>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
