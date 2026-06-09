"use client";

import React, { useEffect, useState } from 'react';
import { Maximize2, Camera, ShieldCheck, Radio, Clock } from 'lucide-react';
import { useAppContext, City } from '@/context/AppContext';

const cityCams: Record<City, { location: string, url: string }[]> = {
  'Delhi': [
    { location: 'Connaught Place Junction', url: 'https://images.unsplash.com/photo-1545147986-a9d6f210df77?q=80&w=1600' },
    { location: 'India Gate Circle', url: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?q=80&w=1600' }
  ],
  'Mumbai': [
    { location: 'Bandra Signal', url: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?q=80&w=1600' },
    { location: 'Marine Drive North', url: 'https://images.unsplash.com/photo-1566552881560-0be862a7c445?q=80&w=1600' }
  ],
  'Bangalore': [
    { location: 'Silk Board Flyover', url: 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?q=80&w=1600' },
    { location: 'Electronic City Toll', url: 'https://images.unsplash.com/photo-1590059393165-27a36a73c17a?q=80&w=1600' }
  ],
  'Lucknow': [
    { location: 'Hazratganj Main', url: 'https://images.unsplash.com/photo-1502600148151-a49a9362f21e?q=80&w=1600' },
    { location: 'Gomti Nagar Ext', url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=1600' }
  ],
  'Meerut': [
    { location: 'Abu Lane Crossing', url: 'https://images.unsplash.com/photo-1444723121867-7a241cacace9?q=80&w=1600' },
    { location: 'Begum Bridge', url: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=1600' }
  ]
};

const VideoFeed = () => {
  const { currentCity, backendData } = useAppContext();
  const [activeCamIdx, setActiveCamIdx] = useState(0);
  const [timestamp, setTimestamp] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimestamp(now.toLocaleString('en-IN', { 
        day: '2-digit', month: '2-digit', year: 'numeric',
        hour: '2-digit', minute: '2-digit', second: '2-digit',
        hour12: true 
      }));
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  const cams = cityCams[currentCity] || cityCams['Delhi'];
  const activeCam = cams[activeCamIdx % cams.length];
  const isBackendStream = activeCamIdx === 0 && currentCity === 'Delhi';

  return (
    <div className="relative w-full aspect-video rounded-3xl overflow-hidden bg-gray-900 shadow-xl border border-gray-100 group">
      {/* Feed Image with CCTV Effect */}
      {isBackendStream ? (
        <img 
          src="http://localhost:8000/video-feed" 
          className="absolute inset-0 w-full h-full object-cover grayscale contrast-125 opacity-80" 
          alt="AI Stream"
          onError={(e) => {
            (e.target as HTMLImageElement).src = activeCam.url;
          }}
        />
      ) : (
        <div 
          className="absolute inset-0 bg-cover bg-center grayscale contrast-125 opacity-70 transition-all duration-1000" 
          style={{ backgroundImage: `url(${activeCam.url})` }}
        />
      )}
      
      {/* CCTV Overlays */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="cctv-overlay" />
        <div className="scanline-light" />
        
        {/* Top HUD */}
        <div className="absolute top-6 left-6 right-6 flex justify-between items-start">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-3 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/10">
              <div className="w-2 h-2 bg-red-600 rounded-full animate-pulse" />
              <span className="text-[10px] font-mono text-white font-bold tracking-widest uppercase">LIVE • REC</span>
            </div>
            <div className="bg-black/40 backdrop-blur-sm px-3 py-1 rounded-lg text-[10px] font-bold text-white tracking-wider uppercase border border-white/5">
              {isBackendStream ? 'AI_CORE_01' : `CAM-${activeCamIdx + 1}`} | {currentCity.toUpperCase()}
            </div>
          </div>
          
          <div className="text-right bg-black/40 backdrop-blur-sm px-4 py-2 rounded-xl border border-white/5">
            <div className="text-xs font-mono text-white font-bold">{timestamp}</div>
            <div className="text-[8px] font-bold text-gray-400 uppercase tracking-widest mt-0.5">{isBackendStream ? 'AI Neural Sync: ACTIVE' : 'Signal Encrypted'}</div>
          </div>
        </div>

        {/* Location Label */}
        <div className="absolute bottom-6 left-6">
          <div className="bg-primary/90 backdrop-blur-md px-4 py-2 rounded-xl text-white border border-primary-light/20 shadow-lg">
            <div className="flex items-center gap-2 mb-0.5">
              {isBackendStream ? <ShieldCheck className="w-3 h-3 animate-pulse" /> : <Radio className="w-3 h-3 animate-pulse" />}
              <span className="text-[8px] font-black uppercase tracking-[0.2em]">{isBackendStream ? 'AI Enforcement' : 'Location Hub'}</span>
            </div>
            <div className="text-sm font-black uppercase tracking-tight">{activeCam.location}</div>
          </div>
        </div>
      </div>

      {/* Stats Overlay for AI Feed */}
      {isBackendStream && backendData && (
        <div className="absolute top-1/2 right-6 -translate-y-1/2 space-y-3 pointer-events-none">
           <div className="bg-black/60 backdrop-blur-md p-4 rounded-2xl border border-white/10 text-white min-w-[120px]">
              <p className="text-[8px] font-black text-gray-400 uppercase">Vehicles</p>
              <p className="text-2xl font-black font-mono">{backendData.vehicle_count}</p>
           </div>
           <div className="bg-black/60 backdrop-blur-md p-4 rounded-2xl border border-white/10 text-white min-w-[120px]">
              <p className="text-[8px] font-black text-gray-400 uppercase">Density</p>
              <p className={`text-xl font-black font-mono ${backendData.traffic_level === 'HIGH' ? 'text-primary' : 'text-success'}`}>{backendData.traffic_level}</p>
           </div>
        </div>
      )}

      {/* Controls */}
      <div className="absolute bottom-6 right-6 flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <div className="bg-black/60 backdrop-blur-md p-1.5 rounded-xl flex gap-1 border border-white/10">
          {cams.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setActiveCamIdx(idx)}
              className={`w-8 h-8 rounded-lg text-[10px] font-black transition-all ${
                activeCamIdx === idx ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-gray-400 hover:text-white hover:bg-white/10'
              }`}
            >
              {idx + 1}
            </button>
          ))}
        </div>
        
        <button className="p-3 rounded-xl bg-black/60 backdrop-blur-md border border-white/10 hover:bg-primary transition-all text-white">
          <Camera className="w-4 h-4" />
        </button>
        <button className="p-3 rounded-xl bg-black/60 backdrop-blur-md border border-white/10 hover:bg-primary transition-all text-white">
          <Maximize2 className="w-4 h-4" />
        </button>
      </div>

      {/* Corner Brackets */}
      <div className="absolute top-4 left-4 w-8 h-8 border-t-2 border-l-2 border-white/20" />
      <div className="absolute top-4 right-4 w-8 h-8 border-t-2 border-r-2 border-white/20" />
      <div className="absolute bottom-4 left-4 w-8 h-8 border-b-2 border-l-2 border-white/20" />
      <div className="absolute bottom-4 right-4 w-8 h-8 border-b-2 border-r-2 border-white/20" />
    </div>
  );
};

export default VideoFeed;
