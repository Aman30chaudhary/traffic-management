"use client";

import React, { useEffect, useState } from 'react';
import { gsap } from 'gsap';
import { Shield, Terminal, Cpu, Database, Globe } from 'lucide-react';

const LoadingScreen = ({ onComplete }: { onComplete: () => void }) => {
  const [progress, setProgress] = useState(0);
  const [logs, setLogs] = useState<string[]>([]);

  const bootLogs = [
    "INITIALIZING CENTRAL KERNEL...",
    "CONNECTING TO STATE SURVEILLANCE GRID...",
    "MOUNTING REGIONAL DATABASES...",
    "BOOTING AI TRAFFIC ENGINE...",
    "ESTABLISHING SECURE GOVT PROTOCOLS...",
    "SYNCING SMART CITY NODES...",
    "OPTIMIZING REGIONAL ALGORITHMS...",
    "SYSTEM READY."
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(timer);
          setTimeout(onComplete, 800);
          return 100;
        }
        return prev + 1;
      });
    }, 30);

    const logTimer = setInterval(() => {
      setLogs(prev => {
        if (prev.length < bootLogs.length) {
          return [...prev, bootLogs[prev.length]];
        }
        return prev;
      });
    }, 400);

    gsap.to(".loading-bar", {
      width: "100%",
      duration: 3,
      ease: "power2.inOut"
    });

    return () => {
      clearInterval(timer);
      clearInterval(logTimer);
    };
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-[100] bg-[#f8f9fb] flex flex-col items-center justify-center p-8 overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none" 
           style={{ backgroundImage: 'radial-gradient(#d32f2f 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
      
      <div className="relative z-10 w-full max-w-xl space-y-12">
        <div className="flex flex-col items-center text-center space-y-6">
          <div className="relative">
            <div className="w-24 h-24 bg-white rounded-[32px] flex items-center justify-center border-2 border-primary/20 shadow-xl relative z-10">
              <Shield className="text-primary w-12 h-12" />
            </div>
            <div className="absolute -inset-4 border border-primary/10 rounded-full animate-spin-slow" />
            <div className="absolute -inset-8 border border-gray-200 rounded-full animate-spin-slow opacity-50 direction-reverse" />
          </div>
          
          <div className="space-y-2">
            <h1 className="text-4xl font-black text-gray-800 tracking-tighter uppercase">Smart City OS</h1>
            <p className="text-xs text-primary font-black tracking-[0.5em] opacity-60">NATIONAL TRAFFIC COMMAND v2.0.4</p>
          </div>
        </div>

        <div className="space-y-6">
          <div className="space-y-3">
            <div className="flex justify-between items-end px-1">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-primary" />
                <span className="text-[10px] text-gray-400 font-black uppercase tracking-widest">System Boot Sequence</span>
              </div>
              <span className="text-primary font-mono text-xl font-black">{progress}%</span>
            </div>
            <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden border border-gray-200 p-[2px]">
              <div className="loading-bar h-full bg-primary rounded-full shadow-lg shadow-primary/20 w-0" />
            </div>
          </div>

          <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm h-48 overflow-hidden font-mono text-[10px] space-y-2">
            {logs.map((log, i) => (
              <div key={i} className="flex items-center gap-3 text-gray-400 animate-in slide-in-from-left-2 duration-300">
                <span className="text-primary opacity-40 font-black">&gt;&gt;</span>
                <span className={i === logs.length - 1 ? "text-gray-800 font-black" : "font-bold"}>{log}</span>
                {i === logs.length - 1 && <div className="w-1.5 h-3 bg-primary animate-pulse" />}
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-center gap-12 pt-4">
          {[
            { icon: Cpu, label: "AI Core" },
            { icon: Database, label: "Data Hub" },
            { icon: Globe, label: "Grid" }
          ].map((item, i) => (
            <div key={i} className="flex flex-col items-center gap-2 group">
              <item.icon className="w-5 h-5 text-gray-300 group-hover:text-primary transition-colors" />
              <span className="text-[8px] text-gray-400 font-black uppercase tracking-widest">{item.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LoadingScreen;
