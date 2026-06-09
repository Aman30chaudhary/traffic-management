"use client";

import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, BarChart } from 'lucide-react';
import { useAppContext } from '@/context/AppContext';

const data = [
  { time: '06:00', flow: 400 },
  { time: '09:00', flow: 1200 },
  { time: '12:00', flow: 900 },
  { time: '15:00', flow: 1100 },
  { time: '18:00', flow: 1500 },
  { time: '21:00', flow: 800 },
  { time: '00:00', flow: 300 },
];

const GraphSection = () => {
  const { currentCity } = useAppContext();

  return (
    <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col h-full">
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center text-primary">
            <BarChart className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-black text-gray-800 tracking-tight uppercase">Traffic Trend</h3>
            <p className="text-[10px] text-gray-400 font-bold tracking-widest uppercase">Node: {currentCity}_Main_Grid</p>
          </div>
        </div>
        <div className="flex items-center gap-2 px-3 py-1 rounded-lg bg-green-50 border border-green-100 text-green-600">
          <TrendingUp className="w-3 h-3" />
          <span className="text-[10px] font-black uppercase tracking-widest">Real-time</span>
        </div>
      </div>

      <div className="flex-1 min-h-[200px] w-full">
        <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0} initialDimension={{ width: 360, height: 220 }}>
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorFlow" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#d32f2f" stopOpacity={0.2}/>
                <stop offset="95%" stopColor="#d32f2f" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
            <XAxis 
              dataKey="time" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 'bold' }}
              dy={10}
            />
            <YAxis hide />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: '#ffffff', 
                border: '1px solid #f1f5f9',
                borderRadius: '12px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
              }}
              itemStyle={{ color: '#d32f2f', fontWeight: 'bold', fontSize: '12px' }}
            />
            <Area 
              type="monotone" 
              dataKey="flow" 
              stroke="#d32f2f" 
              strokeWidth={3}
              fillOpacity={1} 
              fill="url(#colorFlow)" 
              animationDuration={1500}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default GraphSection;
