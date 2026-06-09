"use client";

import React, { useState } from 'react';
import { FileText, Download, Calendar, Printer, Share2, CheckCircle, Clock, ShieldCheck, MapPin } from 'lucide-react';
import { useAppContext } from '@/context/AppContext';

const DailyReportPage = () => {
  const { currentCity, stats } = useAppContext();
  const [isExporting, setIsLoading] = useState(false);

  const handleExport = () => {
    setIsLoading(true);
    setTimeout(() => setIsLoading(false), 2000);
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex justify-between items-end">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <FileText className="w-5 h-5 text-primary" />
            <span className="text-xs font-black text-primary uppercase tracking-[0.2em]">{currentCity} Node</span>
          </div>
          <h2 className="text-3xl font-black tracking-tighter text-gray-800 uppercase">Daily Traffic Report</h2>
          <p className="text-gray-400 font-bold text-sm mt-1 uppercase tracking-widest">Consolidated Performance & AI Audit Logs</p>
        </div>
        <div className="flex gap-4">
          <button className="bg-white px-5 py-2.5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-2 text-xs font-black text-gray-500 hover:text-primary transition-all">
            <Calendar className="w-4 h-4" />
            22 April 2026
          </button>
          <button 
            onClick={handleExport}
            className="bg-primary px-6 py-2.5 rounded-2xl flex items-center gap-2 text-xs font-black text-white shadow-lg shadow-primary/20 hover:bg-red-700 transition-all uppercase tracking-widest disabled:opacity-50"
            disabled={isExporting}
          >
            {isExporting ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            {isExporting ? 'Generating PDF...' : 'Export PDF'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Report Overview */}
        <div className="lg:col-span-8 space-y-8">
          <div className="bg-white p-10 rounded-[40px] border border-gray-100 shadow-sm space-y-10 relative overflow-hidden">
             {/* Watermark */}
             <ShieldCheck className="absolute -bottom-10 -right-10 w-64 h-64 text-gray-50 opacity-40 rotate-12" />
             
             <div className="flex justify-between items-start relative z-10">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-[24px] bg-primary/5 flex items-center justify-center text-primary border border-primary/10">
                    <ShieldCheck className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-gray-800 tracking-tight uppercase">Performance Audit</h3>
                    <p className="text-xs text-gray-400 font-black uppercase tracking-widest mt-1">Ref: GOV-AUD-2026-04-22</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-green-50 text-green-700 border border-green-100 text-[10px] font-black uppercase tracking-widest">
                    <CheckCircle className="w-3 h-3" />
                    Verified by AI
                  </div>
                </div>
             </div>

             <div className="grid grid-cols-2 gap-12 relative z-10">
                <div className="space-y-6">
                  <div className="space-y-2">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Total Vehicle Volume</p>
                    <p className="text-3xl font-black text-gray-800">4,28,452 <span className="text-xs text-gray-400 uppercase">Vehicles</span></p>
                  </div>
                  <div className="space-y-2">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Average Density Index</p>
                    <p className="text-3xl font-black text-primary">{Math.round(stats.trafficDensity)}% <span className="text-xs text-gray-400 uppercase">Saturation</span></p>
                  </div>
                </div>
                <div className="space-y-6">
                  <div className="space-y-2">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Confirmed Violations</p>
                    <p className="text-3xl font-black text-red-600">{stats.violations} <span className="text-xs text-gray-400 uppercase">Incidents</span></p>
                  </div>
                  <div className="space-y-2">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Signal Uptime</p>
                    <p className="text-3xl font-black text-success">99.9% <span className="text-xs text-gray-400 uppercase">Operational</span></p>
                  </div>
                </div>
             </div>

             <div className="pt-10 border-t border-gray-50 space-y-6 relative z-10">
                <h4 className="text-sm font-black text-gray-800 uppercase tracking-widest">Summary Conclusion</h4>
                <p className="text-sm text-gray-500 font-bold leading-relaxed">
                  The {currentCity} node maintained a standard operational capacity today. Peak congestion was recorded at {stats.peakTime} with a saturation index of {stats.trafficDensity + 5}%. AI automated enforcement successfully processed {stats.violations} violations with a 99.4% confidence score. No critical system failures reported.
                </p>
             </div>
          </div>
        </div>

        {/* Sidebar Info */}
        <div className="lg:col-span-4 space-y-8">
          <div className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm space-y-6">
            <h3 className="text-sm font-black text-gray-800 uppercase tracking-widest">Report Actions</h3>
            <div className="space-y-3">
              <button className="w-full p-4 rounded-2xl bg-gray-50 border border-gray-100 hover:border-primary/20 hover:bg-white transition-all flex items-center justify-between group">
                <span className="text-[10px] font-black uppercase tracking-widest text-gray-500 group-hover:text-gray-800">Print Official Copy</span>
                <Printer className="w-4 h-4 text-gray-300 group-hover:text-primary transition-colors" />
              </button>
              <button className="w-full p-4 rounded-2xl bg-gray-50 border border-gray-100 hover:border-primary/20 hover:bg-white transition-all flex items-center justify-between group">
                <span className="text-[10px] font-black uppercase tracking-widest text-gray-500 group-hover:text-gray-800">Share with Authorities</span>
                <Share2 className="w-4 h-4 text-gray-300 group-hover:text-primary transition-colors" />
              </button>
            </div>
          </div>

          <div className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm space-y-6">
            <h3 className="text-sm font-black text-gray-800 uppercase tracking-widest">Audit Timeline</h3>
            <div className="space-y-6">
              {[
                { time: '10:00 PM', event: 'Nightly Sync Complete' },
                { time: '08:00 PM', event: 'Peak Data Aggregated' },
                { time: '02:00 PM', event: 'Mid-day Audit Verified' },
                { time: '09:00 AM', event: 'Morning Flow Synced' },
              ].map((item, i) => (
                <div key={i} className="flex gap-4 items-start">
                  <div className="mt-1 w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                  <div>
                    <p className="text-[10px] font-black text-gray-800 uppercase">{item.event}</p>
                    <p className="text-[10px] text-gray-400 font-bold font-mono mt-0.5">{item.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DailyReportPage;
