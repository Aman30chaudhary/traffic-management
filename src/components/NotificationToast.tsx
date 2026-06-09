"use client";

import React, { useEffect, useState } from 'react';
import { useAppContext } from '@/context/AppContext';
import { AlertTriangle, ShieldAlert, X } from 'lucide-react';

const NotificationToast = () => {
  const { notifications } = useAppContext();
  const [visible, setVisible] = useState(false);
  const [currentNotif, setCurrentNotif] = useState<any>(null);

  useEffect(() => {
    if (notifications.length > 0) {
      const latest = notifications[0];
      if (latest.type === 'error' || latest.type === 'warning') {
        setCurrentNotif(latest);
        setVisible(true);
        const timer = setTimeout(() => setVisible(false), 5000);
        return () => clearTimeout(timer);
      }
    }
  }, [notifications]);

  if (!visible || !currentNotif) return null;

  return (
    <div className="fixed bottom-10 right-10 z-[60] animate-in slide-in-from-right-10 duration-500">
      <div className={`bg-white p-6 rounded-3xl border-2 shadow-2xl flex items-center gap-6 max-w-md ${
        currentNotif.type === 'error' ? 'border-primary' : 'border-warning'
      }`}>
        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
          currentNotif.type === 'error' ? 'bg-primary text-white' : 'bg-warning text-white'
        }`}>
          {currentNotif.type === 'error' ? <ShieldAlert className="w-6 h-6 animate-pulse" /> : <AlertTriangle className="w-6 h-6" />}
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <span className={`text-[10px] font-black uppercase tracking-widest ${
              currentNotif.type === 'error' ? 'text-primary' : 'text-warning'
            }`}>
              {currentNotif.city} ALERT
            </span>
            <span className="text-[10px] text-gray-400 font-bold">{currentNotif.time}</span>
          </div>
          <p className="text-sm font-black text-gray-800 uppercase tracking-tight truncate">
            {currentNotif.message}
          </p>
        </div>

        <button 
          onClick={() => setVisible(false)}
          className="p-2 hover:bg-gray-50 rounded-xl transition-colors text-gray-400 hover:text-gray-800"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default NotificationToast;
