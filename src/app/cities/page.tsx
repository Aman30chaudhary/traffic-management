"use client";

import React from 'react';
import { useAppContext, City } from '@/context/AppContext';
import { MapPin, Activity, AlertTriangle, TrafficCone, ArrowRight, TrendingUp } from 'lucide-react';
import Link from 'next/link';

const CitiesPage = () => {
  const { citiesData, setCurrentCity } = useAppContext();

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-black tracking-tighter text-gray-800 uppercase">National City Network</h2>
          <p className="text-gray-400 font-bold text-sm mt-1 uppercase tracking-widest">Multi-City Traffic Infrastructure Monitoring</p>
        </div>
        <div className="bg-white px-5 py-2.5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-3">
          <span className="text-xs font-black text-gray-600 uppercase tracking-widest">Active Nodes: {Object.keys(citiesData).length}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {Object.entries(citiesData).map(([city, data]) => (
          <div key={city} className="bg-white rounded-[32px] border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-500 overflow-hidden group">
            <div className="p-8">
              <div className="flex justify-between items-start mb-8">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-primary/5 flex items-center justify-center text-primary border border-primary/10">
                    <MapPin className="w-7 h-7" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-gray-800 tracking-tighter uppercase">{city}</h3>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Region Node: North_01</p>
                  </div>
                </div>
                <div className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 ${
                  data.trafficDensity > 70 ? 'bg-red-50 text-red-600 border border-red-100' : 
                  data.trafficDensity > 40 ? 'bg-orange-50 text-orange-600 border border-orange-100' : 
                  'bg-green-50 text-green-600 border border-green-100'
                }`}>
                  <div className={`w-1.5 h-1.5 rounded-full ${data.trafficDensity > 70 ? 'bg-red-600' : data.trafficDensity > 40 ? 'bg-orange-600' : 'bg-green-600'} animate-pulse`} />
                  {data.trafficDensity > 70 ? 'Heavy Traffic' : data.trafficDensity > 40 ? 'Moderate' : 'Optimal'}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6 mb-8">
                <div className="space-y-1">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Density Index</p>
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-black text-gray-800">{Math.round(data.trafficDensity)}%</span>
                    <TrendingUp className="w-3 h-3 text-red-500" />
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Active Signals</p>
                  <p className="text-2xl font-black text-gray-800">{data.activeSignals}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Violations</p>
                  <p className="text-2xl font-black text-gray-800">{data.violations}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Peak Time</p>
                  <p className="text-sm font-black text-gray-600">{data.peakTime}</p>
                </div>
              </div>

              <div className="pt-6 border-t border-gray-50">
                <Link 
                  href="/"
                  onClick={() => setCurrentCity(city as City)}
                  className="w-full py-4 rounded-2xl bg-gray-50 border border-gray-100 text-gray-800 text-[10px] font-black uppercase tracking-[0.2em] flex items-center justify-center gap-2 group-hover:bg-primary group-hover:text-white group-hover:border-primary transition-all duration-300"
                >
                  Access Command Dashboard
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CitiesPage;
