"use client";

import React from 'react';
import { useAppContext, City } from '@/context/AppContext';
import { TrafficCone, Zap, Activity } from 'lucide-react';

const cityRoads: Record<City, { name: string, traffic: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL', signal: 'RED' | 'GREEN' | 'YELLOW' }[]> = {
  'Delhi': [
    { name: 'NH-44 GT Road', traffic: 'HIGH', signal: 'RED' },
    { name: 'Outer Ring Road', traffic: 'MEDIUM', signal: 'GREEN' },
    { name: 'Connaught Place Inner', traffic: 'CRITICAL', signal: 'RED' },
    { name: 'DND Flyway', traffic: 'LOW', signal: 'GREEN' },
  ],
  'Mumbai': [
    { name: 'Western Express Highway', traffic: 'CRITICAL', signal: 'RED' },
    { name: 'Eastern Freeway', traffic: 'MEDIUM', signal: 'GREEN' },
    { name: 'Marine Drive', traffic: 'HIGH', signal: 'YELLOW' },
    { name: 'Link Road Bandra', traffic: 'CRITICAL', signal: 'RED' },
  ],
  'Bangalore': [
    { name: 'Silk Board Junction', traffic: 'CRITICAL', signal: 'RED' },
    { name: 'Hosur Road', traffic: 'HIGH', signal: 'RED' },
    { name: 'Bannerghatta Road', traffic: 'MEDIUM', signal: 'GREEN' },
    { name: 'MG Road', traffic: 'HIGH', signal: 'YELLOW' },
  ],
  'Lucknow': [
    { name: 'Shaheed Path', traffic: 'MEDIUM', signal: 'GREEN' },
    { name: 'Hazratganj Crossing', traffic: 'HIGH', signal: 'RED' },
    { name: 'Lohia Path', traffic: 'LOW', signal: 'GREEN' },
    { name: 'Sitapur Road', traffic: 'MEDIUM', signal: 'GREEN' },
  ],
  'Meerut': [
    { name: 'NH-58 Meerut Road', traffic: 'HIGH', signal: 'RED' },
    { name: 'Abu Lane', traffic: 'MEDIUM', signal: 'GREEN' },
    { name: 'Begum Bridge', traffic: 'HIGH', signal: 'RED' },
    { name: 'Hapur Road', traffic: 'LOW', signal: 'GREEN' },
  ],
};

const RoadStatusPanel = () => {
  const { currentCity, isEmergencyMode } = useAppContext();
  const roads = cityRoads[currentCity] || [];

  return (
    <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden flex flex-col h-full">
      <div className="p-6 border-b border-gray-50 bg-gray-50/50 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
            <TrafficCone className="w-4 h-4" />
          </div>
          <h3 className="text-sm font-black text-gray-800 tracking-tight uppercase">Road Infrastructure Status</h3>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {roads.map((road, i) => (
          <div key={i} className="flex items-center justify-between p-4 rounded-2xl bg-gray-50 border border-gray-100 hover:border-primary/20 hover:bg-white transition-all group">
            <div className="flex items-center gap-4">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center border-2 ${
                road.traffic === 'CRITICAL' ? 'bg-red-50 border-primary/20 text-primary' :
                road.traffic === 'HIGH' ? 'bg-orange-50 border-orange-200 text-orange-600' :
                road.traffic === 'MEDIUM' ? 'bg-blue-50 border-blue-200 text-blue-600' :
                'bg-green-50 border-green-200 text-green-600'
              }`}>
                <Activity className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-black text-gray-800 uppercase tracking-tight">{road.name}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className={`text-[9px] font-black uppercase tracking-widest ${
                    road.traffic === 'CRITICAL' ? 'text-primary' :
                    road.traffic === 'HIGH' ? 'text-orange-600' :
                    road.traffic === 'MEDIUM' ? 'text-blue-600' :
                    'text-green-600'
                  }`}>
                    {road.traffic} TRAFFIC
                  </span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
               <div className="flex flex-col items-end mr-2">
                  <span className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1">Signal</span>
                  <div className="flex gap-1">
                     <div className={`w-2 h-2 rounded-full ${isEmergencyMode || road.signal === 'GREEN' ? 'bg-success shadow-[0_0_8px_rgba(34,197,94,0.6)]' : 'bg-gray-200'}`} />
                     <div className={`w-2 h-2 rounded-full ${!isEmergencyMode && road.signal === 'YELLOW' ? 'bg-warning shadow-[0_0_8px_rgba(234,179,8,0.6)]' : 'bg-gray-200'}`} />
                     <div className={`w-2 h-2 rounded-full ${!isEmergencyMode && road.signal === 'RED' ? 'bg-primary shadow-[0_0_8px_rgba(239,68,68,0.6)]' : 'bg-gray-200'}`} />
                  </div>
               </div>
               <div className="w-8 h-8 rounded-lg bg-white border border-gray-100 flex items-center justify-center text-gray-400 group-hover:text-primary transition-colors shadow-sm">
                  <Zap className="w-4 h-4" />
               </div>
            </div>
          </div>
        ))}
      </div>

      <div className="p-4 border-t border-gray-50 bg-gray-50/30 text-[9px] font-black text-gray-400 flex justify-between uppercase tracking-widest">
        <span>Updates every 30s</span>
        <span className="text-primary animate-pulse">Live from regional nodes</span>
      </div>
    </div>
  );
};

export default RoadStatusPanel;
