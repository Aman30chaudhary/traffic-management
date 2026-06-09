"use client";

import React, { useState } from 'react';
import { Camera, Search, Filter, RefreshCcw, MoreVertical, Wifi, WifiOff, MapPin, Maximize2, X, Activity, ShieldCheck, Radio, RotateCcw, Power } from 'lucide-react';
import { useAppContext, City } from '@/context/AppContext';

const CamerasPage = () => {
  const { cameras, toggleCamera, addNotification } = useAppContext();
  const [search, setSearch] = useState('');
  const [selectedCam, setSelectedCam] = useState<any>(null);
  const [filterCity, setFilterCity] = useState<City | 'All'>('All');
  const [isPlaybackMode, setPlaybackMode] = useState(false);

  const filteredCameras = cameras.filter(cam => {
    const matchesSearch = cam.name.toLowerCase().includes(search.toLowerCase()) || 
                         cam.id.toLowerCase().includes(search.toLowerCase());
    const matchesCity = filterCity === 'All' || cam.city === filterCity;
    return matchesSearch && matchesCity;
  });

  const handlePlayback = () => {
    setPlaybackMode(true);
    addNotification('info', 'Switching to Playback Mode: Accessing last 10 minutes of buffer.');
    setTimeout(() => {
      setPlaybackMode(false);
      addNotification('success', 'Playback completed. Returning to Live Feed.');
    }, 5000);
  };

  const cities: (City | 'All')[] = ['All', 'Delhi', 'Mumbai', 'Bangalore', 'Lucknow', 'Meerut'];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Fullscreen Camera Modal */}
      {selectedCam && (
        <div className="fixed inset-0 z-[100] bg-gray-900/95 backdrop-blur-xl flex items-center justify-center p-6 animate-in zoom-in-95 duration-300">
           <div className="w-full max-w-6xl aspect-video bg-black rounded-[40px] overflow-hidden relative shadow-2xl border-4 border-white/10">
              {/* Dummy video background */}
              <div className="absolute inset-0 bg-cover bg-center grayscale contrast-125 opacity-60" style={{ backgroundImage: `url(${selectedCam.feedUrl})` }} />
              <div className="absolute inset-0 bg-black/40" />
              <div className="cctv-overlay" />
              
              {isPlaybackMode && (
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 text-center">
                   <div className="bg-primary/20 backdrop-blur-md px-10 py-6 rounded-[32px] border border-primary/40 flex items-center gap-6">
                      <RotateCcw className="w-10 h-10 text-white animate-spin" />
                      <div className="text-left">
                         <p className="text-xl font-black text-white uppercase tracking-widest">REPLAYING BUFFER</p>
                         <p className="text-[10px] font-bold text-white/70 uppercase">Timestamp: 10:42:15 AM</p>
                      </div>
                   </div>
                </div>
              )}

              {/* Detection Overlays (Simulated) */}
              {!isPlaybackMode && (
                <div className="absolute inset-0 p-20 pointer-events-none">
                   <div className="absolute top-[20%] left-[30%] w-32 h-20 border-2 border-primary rounded-lg animate-pulse">
                      <div className="absolute -top-7 left-0 bg-primary px-2 py-1 rounded text-[10px] font-black text-white font-mono">[VEH_#824] CONF: 98%</div>
                   </div>
                   <div className="absolute bottom-[40%] right-[25%] w-40 h-24 border-2 border-primary rounded-lg animate-pulse">
                      <div className="absolute -top-7 left-0 bg-primary px-2 py-1 rounded text-[10px] font-black text-white font-mono">[VEH_#109] CONF: 94%</div>
                   </div>
                   <div className="absolute top-[50%] left-[60%] w-24 h-16 border-2 border-yellow-500 rounded-lg animate-pulse">
                      <div className="absolute -top-7 left-0 bg-yellow-500 px-2 py-1 rounded text-[10px] font-black text-white font-mono">[HUMAN_#01] CONF: 82%</div>
                   </div>
                </div>
              )}

              <div className="absolute top-10 left-10 right-10 flex justify-between items-start">
                 <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-3 bg-black/60 px-4 py-2 rounded-xl border border-white/10 backdrop-blur-md">
                       <div className={`w-2 h-2 rounded-full animate-pulse ${isPlaybackMode ? 'bg-blue-500' : 'bg-red-600'}`} />
                       <span className="text-xs font-black text-white uppercase tracking-widest">{isPlaybackMode ? 'PLAYBACK' : 'LIVE FEED'} • {selectedCam.id}</span>
                    </div>
                    <div className="bg-primary/90 px-4 py-2 rounded-xl text-white border border-primary-light/20 shadow-lg inline-flex items-center gap-2">
                       <Radio className="w-4 h-4 animate-pulse" />
                       <span className="text-sm font-black uppercase tracking-tight">{selectedCam.name}, {selectedCam.city}</span>
                    </div>
                 </div>
                 <button onClick={() => setSelectedCam(null)} className="p-4 rounded-full bg-white/10 hover:bg-red-600 text-white transition-all backdrop-blur-md">
                    <X className="w-6 h-6" />
                 </button>
              </div>

              <div className="absolute bottom-10 left-10 right-10 flex justify-between items-end">
                 <div className="bg-black/60 backdrop-blur-md p-6 rounded-3xl border border-white/10 flex gap-8">
                    <div className="space-y-1">
                       <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Detections</p>
                       <p className="text-3xl font-black text-white font-mono">{selectedCam.vehicles}</p>
                    </div>
                    <div className="w-px h-10 bg-white/10" />
                    <div className="space-y-1">
                       <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Saturation</p>
                       <p className={`text-3xl font-black font-mono ${selectedCam.density === 'Critical' ? 'text-primary' : 'text-success'}`}>{selectedCam.density}</p>
                    </div>
                    <div className="w-px h-10 bg-white/10" />
                    <div className="space-y-1">
                       <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Node Status</p>
                       <div className="flex items-center gap-2">
                          <Activity className="w-4 h-4 text-success animate-bounce" />
                          <span className="text-sm font-black text-success uppercase">Active</span>
                       </div>
                    </div>
                 </div>
                 
                 <div className="flex gap-4">
                    <button 
                      onClick={handlePlayback}
                      className="bg-white/10 hover:bg-white/20 backdrop-blur-md px-6 py-3 rounded-2xl text-[10px] font-black text-white uppercase tracking-widest border border-white/10 transition-all flex items-center gap-2"
                    >
                       <RotateCcw className="w-4 h-4" /> 10m Playback
                    </button>
                    <button className="bg-primary px-6 py-3 rounded-2xl text-[10px] font-black text-white uppercase tracking-widest shadow-lg shadow-primary/20 hover:bg-red-700 transition-all">
                       Capture Frame
                    </button>
                 </div>
              </div>
           </div>
        </div>
      )}

      <div className="flex justify-between items-end">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Camera className="w-5 h-5 text-primary" />
            <span className="text-xs font-black text-primary uppercase tracking-[0.2em]">National Surveillance Grid</span>
          </div>
          <h2 className="text-3xl font-black tracking-tighter text-gray-800 uppercase">Multi-Camera Command</h2>
          <p className="text-gray-400 font-bold text-sm mt-1 uppercase tracking-widest">Managing {cameras.length} AI Nodes Across {cities.length - 1} Cities</p>
        </div>
        <div className="flex gap-3">
          <div className="bg-white px-5 py-2.5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
            <span className="text-[10px] font-black text-gray-600 uppercase tracking-widest">{cameras.filter(c => c.status === 'online').length} Nodes Online</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 bg-white rounded-2xl flex items-center px-6 py-4 border border-gray-100 shadow-sm focus-within:border-primary/40 transition-all">
          <Search className="w-5 h-5 text-gray-400 mr-4" />
          <input 
            type="text" 
            placeholder="Search by Camera ID or Location..." 
            className="bg-transparent border-none outline-none text-gray-800 text-sm w-full font-bold placeholder:text-gray-400"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-4">
          <select 
            className="bg-white px-6 py-4 rounded-2xl border border-gray-100 shadow-sm text-xs font-black text-gray-600 uppercase tracking-widest outline-none focus:border-primary/40 transition-all cursor-pointer"
            value={filterCity}
            onChange={(e) => setFilterCity(e.target.value as any)}
          >
            {cities.map(city => (
              <option key={city} value={city}>{city}</option>
            ))}
          </select>
          <button className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm hover:bg-gray-50 transition-all text-primary">
            <RefreshCcw className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredCameras.map((cam) => (
          <div key={cam.id} className="bg-white rounded-[32px] overflow-hidden border border-gray-100 shadow-sm group hover:shadow-xl transition-all duration-500 flex flex-col">
            <div className="relative aspect-video overflow-hidden bg-gray-900">
              <img 
                src={cam.feedUrl} 
                className={`w-full h-full object-cover transition-all duration-1000 grayscale contrast-125 ${cam.status === 'offline' ? 'opacity-10' : 'group-hover:scale-110 opacity-40'}`} 
                alt={cam.name} 
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-80" />
              <div className="cctv-overlay opacity-20" />
              
              <div className="absolute top-4 left-4 right-4 flex justify-between items-start">
                <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl backdrop-blur-md border ${cam.status === 'online' ? 'bg-green-500/20 border-green-500/30 text-white' : 'bg-red-500/20 border-red-500/30 text-white'}`}>
                  {cam.status === 'online' ? <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" /> : <div className="w-1.5 h-1.5 bg-red-500 rounded-full" />}
                  <span className="text-[9px] font-black uppercase tracking-widest">{cam.status === 'online' ? 'LIVE' : 'OFFLINE'}</span>
                </div>
                {cam.status === 'online' && (
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-black/40 backdrop-blur-md border border-white/10">
                     <div className={`w-1.5 h-1.5 rounded-full ${cam.vehicles > 30 ? 'bg-red-500 animate-ping' : 'bg-success'}`} />
                     <span className="text-[9px] font-mono text-white/70 font-bold uppercase tracking-widest">Signal: {cam.vehicles > 35 ? 'Weak' : 'Strong'}</span>
                  </div>
                )}
                <div className="bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10 text-[9px] font-mono text-white/70 font-bold tracking-widest">
                  {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </div>
              </div>

              {cam.status === 'offline' && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center space-y-2">
                    <WifiOff className="w-10 h-10 text-primary mx-auto opacity-50" />
                    <p className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">Signal Lost</p>
                  </div>
                </div>
              )}

              <div className="absolute bottom-4 left-4">
                 <div className="flex items-center gap-2">
                    <MapPin className="w-3 h-3 text-primary" />
                    <span className="text-[10px] font-black text-white uppercase tracking-widest">{cam.city}</span>
                 </div>
              </div>
            </div>

            <div className="p-6 flex-1 flex flex-col">
              <div className="flex justify-between items-start mb-4">
                <div className="overflow-hidden">
                  <h3 className="text-base font-black text-gray-800 tracking-tight uppercase truncate">{cam.name}</h3>
                  <p className="text-[9px] text-gray-400 font-bold tracking-widest uppercase mt-0.5">{cam.id}</p>
                </div>
                <button 
                  onClick={() => toggleCamera(cam.id)}
                  className={`p-2 rounded-xl transition-all ${cam.status === 'online' ? 'text-gray-400 hover:text-red-500 hover:bg-red-50' : 'text-primary hover:bg-primary/5'}`}
                >
                  <Power className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4 py-4 border-y border-gray-50 my-auto">
                <div className="flex flex-col">
                  <span className="text-[8px] text-gray-400 uppercase font-black tracking-widest mb-1">Detections</span>
                  <span className="text-sm font-black text-gray-800">{cam.status === 'online' ? cam.vehicles : '---'}</span>
                </div>
                <div className="flex flex-col text-right">
                  <span className="text-[8px] text-gray-400 uppercase font-black tracking-widest mb-1">Density</span>
                  <span className={`text-sm font-black uppercase ${cam.density === 'Critical' ? 'text-primary' : cam.status === 'online' ? 'text-success' : 'text-gray-300'}`}>
                    {cam.status === 'online' ? cam.density : '---'}
                  </span>
                </div>
              </div>
              
              <button 
                onClick={() => cam.status === 'online' && setSelectedCam(cam)}
                className={`w-full mt-6 py-3.5 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-2 ${cam.status === 'online' ? 'bg-gray-800 text-white shadow-lg hover:bg-black' : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}
              >
                <Maximize2 className="w-3.5 h-3.5" />
                Expand Node
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CamerasPage;
