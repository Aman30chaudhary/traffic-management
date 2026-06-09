"use client";

import React from 'react';
import { Car, Activity, AlertTriangle, TrafficCone, TrendingUp, TrendingDown } from 'lucide-react';
import { useAppContext } from '@/context/AppContext';

const AnalyticsCards = () => {
  const { stats } = useAppContext();

  const statItems = [
    { 
      label: 'Total Vehicles', 
      value: stats.totalVehicles, 
      trend: '+4.2%',
      isPositive: true,
      icon: Car, 
      color: 'text-primary', 
      bg: 'bg-primary/5',
      border: 'border-primary/10'
    },
    { 
      label: 'Traffic Density', 
      value: Math.round(stats.trafficDensity), 
      suffix: '%',
      trend: '-2.1%',
      isPositive: true,
      icon: Activity, 
      color: 'text-orange-600', 
      bg: 'bg-orange-50',
      border: 'border-orange-100'
    },
    { 
      label: 'Violations Today', 
      value: stats.violations, 
      trend: '+12%',
      isPositive: false,
      icon: AlertTriangle, 
      color: 'text-red-600', 
      bg: 'bg-red-50',
      border: 'border-red-100'
    },
    { 
      label: 'Active Signals', 
      value: stats.activeSignals, 
      trend: 'Stable',
      isPositive: true,
      icon: TrafficCone, 
      color: 'text-success', 
      bg: 'bg-green-50',
      border: 'border-green-100'
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 w-full">
      {statItems.map((stat) => (
        <div
          key={stat.label}
          className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300 group"
        >
          <div className="flex justify-between items-start mb-6">
            <div className={`w-14 h-14 rounded-2xl ${stat.bg} ${stat.border} flex items-center justify-center transition-transform duration-300 group-hover:scale-105`}>
              <stat.icon className={`${stat.color} w-7 h-7`} />
            </div>
            <div className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-black ${
              stat.trend === 'Stable' ? 'bg-gray-100 text-gray-500' :
              stat.isPositive ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'
            }`}>
              {stat.trend !== 'Stable' && (stat.isPositive ? <TrendingDown className="w-3 h-3" /> : <TrendingUp className="w-3 h-3" />)}
              {stat.trend}
            </div>
          </div>
          
          <div className="space-y-1">
            <h3 className="text-gray-400 text-xs font-bold uppercase tracking-widest">
              {stat.label}
            </h3>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-gray-800 tracking-tight">
                {stat.value.toLocaleString()}
              </span>
              {stat.suffix && <span className="text-lg font-bold text-gray-400">{stat.suffix}</span>}
            </div>
          </div>
          
          <div className="mt-6 pt-6 border-t border-gray-50 flex items-center justify-between">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Live Updates</span>
            <div className="flex gap-1">
              {[1, 2, 3].map((i) => (
                <div key={i} className={`w-1 h-1 rounded-full ${i === 1 ? 'bg-primary animate-pulse' : 'bg-gray-200'}`} />
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default AnalyticsCards;
