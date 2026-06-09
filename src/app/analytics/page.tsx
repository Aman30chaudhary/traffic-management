"use client";

import React, { useState } from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell, PieChart, Pie
} from 'recharts';
import { TrendingUp, Users, Clock, AlertTriangle, Download, Calendar, BarChart2, BarChart3, ShieldAlert, PieChart as PieChartIcon, Zap, ArrowRight } from 'lucide-react';
import { useAppContext, City } from '@/context/AppContext';

const AnalyticsPage = () => {
  const { currentCity, citiesData, vehicleCounts, hourlySeries, dailySeries, hotspots, aiInsights, prediction } = useAppContext();
  const [compareCity, setCompareCity] = useState<City>('Mumbai');
  const [activeTab, setActiveTab] = useState<'Comparison' | 'HeatZones' | 'Predictive'>('Comparison');

  const currentData = citiesData[currentCity];
  const targetData = citiesData[compareCity];

  const comparisonData = [
    { name: 'Density', current: currentData.trafficDensity, compare: targetData.trafficDensity },
    { name: 'Violations', current: currentData.violations / 2, compare: targetData.violations / 2 },
    { name: 'Signals', current: currentData.activeSignals / 4, compare: targetData.activeSignals / 4 },
  ];

  const vehicleDistribution = [
    { name: 'Cars', value: vehicleCounts.car },
    { name: 'Bikes', value: vehicleCounts.motorcycle },
    { name: 'Buses', value: vehicleCounts.bus },
    { name: 'Trucks', value: vehicleCounts.truck },
  ];

  const COLORS = ['#d32f2f', '#1976d2', '#388e3c', '#fbc02d'];
  const predictiveCards = [
    { time: '+15 Minutes', level: prediction, confidence: '96%' },
    { time: '+30 Minutes', level: prediction === 'HIGH' ? 'HIGH' : 'MEDIUM', confidence: '91%' },
    { time: '+60 Minutes', level: prediction === 'LOW' ? 'LOW' : 'MEDIUM', confidence: '86%' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex justify-between items-end">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <BarChart3 className="w-5 h-5 text-primary" />
            <span className="text-xs font-black text-primary uppercase tracking-[0.2em]">National Analytics Hub</span>
          </div>
          <h2 className="text-3xl font-black tracking-tighter text-gray-800 uppercase">Data Intelligence Center</h2>
          <p className="text-gray-400 font-bold text-sm mt-1 uppercase tracking-widest">Regional Hub Comparative Analysis</p>
        </div>
        
        <div className="flex gap-2 bg-white p-1.5 rounded-2xl border border-gray-100 shadow-sm">
           {['Comparison', 'HeatZones', 'Predictive'].map(tab => (
             <button 
               key={tab}
               onClick={() => setActiveTab(tab as any)}
               className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                 activeTab === tab ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-gray-400 hover:text-gray-600'
               }`}
             >
               {tab}
             </button>
           ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Comparison Column */}
        <div className="lg:col-span-8 space-y-8">
           {activeTab === 'Comparison' && (
             <div className="bg-white p-10 rounded-[40px] border border-gray-100 shadow-sm space-y-10">
                <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                   <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary border border-primary/20">
                         <BarChart3 className="w-8 h-8" />
                      </div>
                      <div>
                         <h3 className="text-xl font-black text-gray-800 tracking-tighter uppercase">Cross-Hub Comparison</h3>
                         <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Comparing {currentCity} vs {compareCity}</p>
                      </div>
                   </div>
                   <div className="flex items-center gap-3 bg-gray-50 p-3 rounded-2xl border border-gray-100">
                      <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2">Compare with:</span>
                      <select 
                        value={compareCity}
                        onChange={(e) => setCompareCity(e.target.value as any)}
                        className="bg-white border border-gray-100 rounded-xl px-4 py-2 text-[10px] font-black text-gray-700 outline-none focus:border-primary/30 transition-all cursor-pointer"
                      >
                         {['Delhi', 'Mumbai', 'Bangalore', 'Lucknow', 'Meerut'].filter(c => c !== currentCity).map(city => (
                           <option key={city} value={city}>{city}</option>
                         ))}
                      </select>
                   </div>
                </div>

                <div className="h-[400px] w-full">
                  <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0} initialDimension={{ width: 640, height: 360 }}>
                    <BarChart data={comparisonData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 900, fill: '#9ca3af' }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 900, fill: '#9ca3af' }} />
                      <Tooltip 
                        cursor={{ fill: '#f9fafb' }}
                        contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                      />
                      <Bar dataKey="current" name={currentCity} fill="#d32f2f" radius={[6, 6, 0, 0]} barSize={40} />
                      <Bar dataKey="compare" name={compareCity} fill="#1976d2" radius={[6, 6, 0, 0]} barSize={40} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="grid grid-cols-2 gap-8 pt-6 border-t border-gray-50">
                   <div className="space-y-4">
                      <div className="flex items-center gap-3">
                         <div className="w-3 h-3 rounded-full bg-primary" />
                         <span className="text-[11px] font-black text-gray-800 uppercase tracking-widest">{currentCity} Node Performance</span>
                      </div>
                      <p className="text-xs text-gray-500 font-bold leading-relaxed">
                         Current saturation levels in {currentCity} are {currentData.trafficDensity > targetData.trafficDensity ? 'higher' : 'lower'} than {compareCity} hub by {Math.abs(currentData.trafficDensity - targetData.trafficDensity)}%.
                      </p>
                   </div>
                   <div className="space-y-4">
                      <div className="flex items-center gap-3">
                         <div className="w-3 h-3 rounded-full bg-blue-600" />
                         <span className="text-[11px] font-black text-gray-800 uppercase tracking-widest">{compareCity} Node Performance</span>
                      </div>
                      <p className="text-xs text-gray-500 font-bold leading-relaxed">
                         Comparative analytics show {compareCity} maintaining a {targetData.trafficDensity > 70 ? 'critical' : 'stable'} grid status.
                      </p>
                   </div>
                </div>
             </div>
           )}

           {activeTab === 'HeatZones' && (
             <div className="bg-white p-10 rounded-[40px] border border-gray-100 shadow-sm space-y-8">
                <div className="flex items-center gap-4">
                   <div className="w-14 h-14 rounded-2xl bg-orange-50 flex items-center justify-center text-orange-600 border border-orange-100">
                      <ShieldAlert className="w-8 h-8" />
                   </div>
                   <div>
                      <h3 className="text-xl font-black text-gray-800 tracking-tighter uppercase">Congestion Heat Zones</h3>
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">High-Load Regional Sectors</p>
                   </div>
                </div>

                <div className="space-y-6">
                   {hotspots.slice(0, 4).map(zone => (
                     <div key={zone.id} className="p-6 rounded-[24px] bg-gray-50 border border-gray-100 space-y-4">
                        <div className="flex justify-between items-center">
                           <span className="text-xs font-black text-gray-800 uppercase">{zone.label}</span>
                           <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest ${zone.intensity > 80 ? 'bg-red-50 text-primary' : zone.intensity > 65 ? 'bg-orange-50 text-orange-600' : 'bg-blue-50 text-blue-600'}`}>
                              {zone.category}
                           </span>
                        </div>
                        <div className="w-full h-2.5 bg-gray-200 rounded-full overflow-hidden">
                           <div className={`h-full ${zone.intensity > 80 ? 'bg-primary' : zone.intensity > 65 ? 'bg-orange-500' : 'bg-blue-500'} transition-all duration-1000`} style={{ width: `${zone.intensity}%` }} />
                        </div>
                        <div className="flex justify-between items-center text-[9px] font-black text-gray-400 uppercase tracking-widest">
                           <span>Saturation: {zone.intensity}%</span>
                           <span>AI Protocol active</span>
                        </div>
                     </div>
                   ))}
                </div>
             </div>
           )}

           {activeTab === 'Predictive' && (
             <div className="bg-white p-10 rounded-[40px] border border-gray-100 shadow-sm space-y-10">
                <div className="flex items-center gap-4">
                   <div className="w-14 h-14 rounded-2xl bg-green-50 flex items-center justify-center text-green-600 border border-green-100">
                      <TrendingUp className="w-8 h-8" />
                   </div>
                   <div>
                      <h3 className="text-xl font-black text-gray-800 tracking-tighter uppercase">AI Predictive Flow</h3>
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Forecast for the next 24 Hours</p>
                   </div>
                </div>
                
                <div className="h-[350px] w-full bg-gray-50 rounded-[32px] border border-gray-100 p-6">
                  <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0} initialDimension={{ width: 640, height: 320 }}>
                    <AreaChart data={hourlySeries.map(item => ({ time: item.label, flow: item.value, predicted: item.predicted }))}>
                      <defs>
                        <linearGradient id="predictiveFlow" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#d32f2f" stopOpacity={0.25}/>
                          <stop offset="95%" stopColor="#d32f2f" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eceff3" />
                      <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 900, fill: '#9ca3af' }} />
                      <YAxis hide />
                      <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} />
                      <Area type="monotone" dataKey="flow" stroke="#d32f2f" strokeWidth={3} fill="url(#predictiveFlow)" />
                      <Area type="monotone" dataKey="predicted" stroke="#1976d2" strokeWidth={2} fillOpacity={0} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                   {predictiveCards.map(item => (
                     <div key={item.time} className="p-6 rounded-3xl bg-gray-50 border border-gray-100 text-center space-y-2">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{item.time}</p>
                        <p className={`text-xl font-black ${item.level === 'HIGH' ? 'text-primary' : item.level === 'MEDIUM' ? 'text-blue-600' : 'text-green-600'}`}>{item.level}</p>
                        <p className="text-[9px] font-bold text-gray-400 uppercase">Confidence: {item.confidence}</p>
                     </div>
                   ))}
                </div>
             </div>
           )}
        </div>

        {/* Right Sidebar Column */}
        <div className="lg:col-span-4 space-y-8">
           <div className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm space-y-8">
              <div className="flex items-center gap-3">
                 <PieChartIcon className="w-5 h-5 text-primary" />
                 <h3 className="text-sm font-black text-gray-800 uppercase tracking-widest">Fleet Analytics</h3>
              </div>
              
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0} initialDimension={{ width: 320, height: 180 }}>
                  <PieChart>
                    <Pie
                      data={vehicleDistribution.filter(d => d.value > 0)}
                      innerRadius={40}
                      outerRadius={70}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {vehicleDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-4">
                 {vehicleDistribution.map((item, i) => (
                   <div key={item.name} className="flex items-center justify-between p-3 rounded-xl bg-gray-50">
                      <div className="flex items-center gap-3">
                         <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                         <span className="text-[10px] font-black text-gray-600 uppercase tracking-widest">{item.name}</span>
                      </div>
                      <span className="text-xs font-black text-gray-800">{item.value}</span>
                   </div>
                 ))}
              </div>
           </div>

           <div className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm space-y-6">
              <div className="flex items-center gap-3">
                 <Zap className="w-5 h-5 text-primary" />
                 <h3 className="text-sm font-black text-gray-800 uppercase tracking-widest">Protocol Intelligence</h3>
              </div>
              <div className="space-y-4">
                 <div className="p-5 rounded-2xl bg-primary/5 border border-primary/10">
                    <p className="text-[10px] font-black text-primary uppercase tracking-widest mb-2">AI Summary</p>
                    <p className="text-xs text-gray-600 font-bold leading-relaxed">
                       {aiInsights[0]?.detail || 'Current traffic patterns indicate stable regional flow with AI-guided enforcement.'}
                    </p>
                 </div>
                 <button className="w-full py-4 rounded-2xl bg-gray-800 text-white text-[10px] font-black uppercase tracking-[0.2em] shadow-lg hover:bg-black transition-all flex items-center justify-center gap-2">
                    Advanced Insights <ArrowRight className="w-4 h-4" />
                 </button>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;
