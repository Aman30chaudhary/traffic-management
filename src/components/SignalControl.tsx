"use client";

import React, { useState, useEffect } from 'react';
import { Power, RotateCcw, Settings2, ShieldAlert } from 'lucide-react';
import { useAppContext } from '@/context/AppContext';

const SignalControl = () => {
  const { isEmergencyMode, toggleEmergencyMode } = useAppContext();
  const [state, setState] = useState<'RED' | 'YELLOW' | 'GREEN'>('GREEN');
  const [countdown, setCountdown] = useState(30);

  useEffect(() => {
    if (isEmergencyMode) {
      setState('GREEN');
      setCountdown(99);
      return;
    }

    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          if (state === 'GREEN') {
            setState('YELLOW');
            return 5;
          } else if (state === 'YELLOW') {
            setState('RED');
            return 30;
          } else {
            setState('GREEN');
            return 30;
          }
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [state, isEmergencyMode]);

  return (
    <div className={`bg-white p-8 rounded-3xl border border-gray-100 shadow-sm h-full flex flex-col items-center justify-between relative overflow-hidden transition-all duration-500 ${isEmergencyMode ? 'ring-2 ring-primary ring-inset bg-red-50/30' : ''}`}>
      <div className="w-full flex justify-between items-start mb-6">
        <div>
          <h3 className="text-sm font-black text-gray-800 tracking-tight uppercase">Signal Control</h3>
          <p className="text-[10px] text-gray-400 font-bold tracking-widest uppercase">ID: SEC-04-A1</p>
        </div>
        <button className="p-2 rounded-lg bg-gray-50 border border-gray-100 hover:border-primary/20 transition-all text-gray-400 hover:text-primary">
          <Settings2 className="w-4 h-4" />
        </button>
      </div>

      {/* Indian Style Vertical Signal */}
      <div className="flex-1 flex gap-12 items-center">
        <div className="bg-gray-800 p-4 rounded-[40px] shadow-2xl border-4 border-gray-700 flex flex-col gap-4 relative">
          <div className="absolute -left-8 top-1/2 -translate-y-1/2 w-8 h-48 border-l-8 border-y-8 border-gray-800 rounded-l-2xl" />
          <div className="absolute -right-8 top-1/2 -translate-y-1/2 w-8 h-48 border-r-8 border-y-8 border-gray-800 rounded-r-2xl" />
          
          {/* Red */}
          <div className={`w-16 h-16 rounded-full border-4 border-black/20 transition-all duration-500 ${state === 'RED' ? 'bg-primary indian-signal-glow-red' : 'bg-red-900/30'}`} />
          
          {/* Yellow */}
          <div className={`w-16 h-16 rounded-full border-4 border-black/20 transition-all duration-500 ${state === 'YELLOW' ? 'bg-warning indian-signal-glow-yellow' : 'bg-yellow-900/30'}`} />
          
          {/* Green */}
          <div className={`w-16 h-16 rounded-full border-4 border-black/20 transition-all duration-500 ${state === 'GREEN' ? 'bg-success indian-signal-glow-green' : 'bg-green-900/30'}`} />
        </div>

        <div className="flex flex-col items-center gap-6">
          <div className="text-center space-y-1">
            <div className={`text-6xl font-black font-mono tracking-tighter ${state === 'RED' ? 'text-primary' : state === 'YELLOW' ? 'text-warning' : 'text-success'}`}>
              {countdown.toString().padStart(2, '0')}
            </div>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Seconds Left</p>
          </div>

          <div className="px-6 py-3 rounded-2xl bg-gray-50 border border-gray-100 text-center">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Status</p>
            <p className={`text-sm font-black uppercase tracking-tight ${state === 'RED' ? 'text-primary' : state === 'YELLOW' ? 'text-warning' : 'text-success'}`}>
              {state} SIGNAL
            </p>
          </div>
        </div>
      </div>

      <div className="w-full grid grid-cols-2 gap-4 mt-8">
        <button className="flex items-center justify-center gap-2 py-4 rounded-2xl bg-gray-50 border border-gray-100 text-[10px] font-black uppercase tracking-widest text-gray-500 hover:bg-white hover:border-primary/20 transition-all">
          <RotateCcw className="w-4 h-4" /> Reset
        </button>
        <button 
          onClick={toggleEmergencyMode}
          className={`flex items-center justify-center gap-2 py-4 rounded-2xl border transition-all text-[10px] font-black uppercase tracking-widest ${
            isEmergencyMode 
              ? 'bg-primary text-white border-primary shadow-lg shadow-primary/20 animate-pulse' 
              : 'bg-white text-primary border-primary/20 hover:bg-red-50'
          }`}
        >
          <Power className="w-4 h-4" /> Emergency
        </button>
      </div>
    </div>
  );
};

export default SignalControl;
