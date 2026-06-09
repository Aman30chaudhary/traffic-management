"use client";

import React, { useEffect, useState, useRef } from 'react';
import { Clock, Bell, MapPin, ChevronDown, Activity, ShieldCheck } from 'lucide-react';
import { useAppContext, City } from '@/context/AppContext';

const cities: City[] = ['Delhi', 'Mumbai', 'Bangalore', 'Lucknow', 'Meerut'];

const Navbar = () => {
  const { currentCity, setCurrentCity, stats } = useAppContext();
  const [time, setTime] = useState<Date | null>(null);
  const [showCityDropdown, setShowCityDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setTime(new Date());
    const timer = setInterval(() => setTime(new Date()), 1000);

    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowCityDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      clearInterval(timer);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <nav className="sticky top-0 right-0 z-40 px-8 py-3 bg-white/80 backdrop-blur-md border-b border-gray-100 flex justify-between items-center">
      <div className="flex items-center gap-8">
        {/* City Selector */}
        <div className="relative" ref={dropdownRef}>
          <button 
            onClick={() => setShowCityDropdown(!showCityDropdown)}
            className="flex items-center gap-3 px-4 py-2 rounded-xl bg-gray-50 border border-gray-100 hover:border-primary/30 transition-all group"
          >
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
              <MapPin className="w-4 h-4" />
            </div>
            <div className="text-left">
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Active City</p>
              <p className="text-sm font-black text-gray-800 flex items-center gap-2">
                {currentCity}
                <ChevronDown className={`w-4 h-4 transition-transform ${showCityDropdown ? 'rotate-180' : ''}`} />
              </p>
            </div>
          </button>

          {showCityDropdown && (
            <div className="absolute top-full left-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 animate-in fade-in slide-in-from-top-2 duration-200">
              {cities.map((city) => (
                <button
                  key={city}
                  onClick={() => {
                    setCurrentCity(city);
                    setShowCityDropdown(false);
                  }}
                  className={`w-full text-left px-4 py-2.5 text-sm font-bold transition-colors ${
                    currentCity === city ? 'text-primary bg-primary/5' : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {city}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="h-8 w-px bg-gray-100" />

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-primary" />
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">
              Density: <span className="text-gray-900">{Math.round(stats.trafficDensity)}%</span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-success" />
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">
              Nodes: <span className="text-gray-900">{stats.activeSignals}</span>
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-6">
        {/* Real-time Clock */}
        <div className="flex items-center gap-3 px-4 py-2 rounded-xl bg-gray-50 border border-gray-100">
          <Clock className="w-4 h-4 text-primary" />
          <span className="text-sm font-mono font-black text-gray-800 min-w-[85px]">
            {time ? time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '--:--:--'}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button className="relative p-2.5 rounded-xl hover:bg-gray-50 transition-colors group">
            <div className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full border-2 border-white" />
            <Bell className="w-5 h-5 text-gray-400 group-hover:text-primary transition-colors" />
          </button>
          <div className="h-8 w-px bg-gray-100" />
          <div className="flex items-center gap-3 pl-3">
            <div className="text-right hidden sm:block">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none">Status</p>
              <p className="text-xs font-black text-success uppercase leading-none mt-1">Authorized</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-primary/10 border-2 border-white shadow-sm flex items-center justify-center">
              <img src={`https://api.dicebear.com/7.x/initials/svg?seed=Admin&backgroundColor=d32f2f`} className="rounded-full" alt="User" />
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
