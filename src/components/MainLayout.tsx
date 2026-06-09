"use client";

import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import LoadingScreen from './LoadingScreen';
import NotificationToast from './NotificationToast';
import { AppProvider, useAppContext } from '@/context/AppContext';
import { usePathname, useRouter } from 'next/navigation';
import { ShieldAlert, AlertTriangle } from 'lucide-react';

const EmergencyBanner = () => {
  const { isEmergencyMode, currentCity } = useAppContext();
  
  if (!isEmergencyMode) return null;

  return (
    <div className="bg-primary text-white py-3 px-8 flex items-center justify-between animate-pulse sticky top-0 z-[60] shadow-xl">
      <div className="flex items-center gap-4">
        <ShieldAlert className="w-5 h-5" />
        <span className="text-[10px] font-black uppercase tracking-[0.3em]">
          CRITICAL: EMERGENCY OVERRIDE ACTIVE IN {currentCity} NODE • ALL SIGNALS FORCED GREEN
        </span>
      </div>
      <div className="flex items-center gap-2">
        <AlertTriangle className="w-4 h-4" />
        <span className="text-[10px] font-black uppercase tracking-widest">Protocol 7-Alpha Engaged</span>
      </div>
    </div>
  );
};

const LayoutContent = ({ children }: { children: React.ReactNode }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const isLoginPage = pathname === '/login';
  const { addNotification } = useAppContext();

  useEffect(() => {
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    if (!isLoggedIn && !isLoginPage) {
      router.push('/login');
    }
  }, [isLoginPage, router]);

  // Periodic Sync Animation
  useEffect(() => {
    if (isLoginPage) return;
    const interval = setInterval(() => {
      setIsSyncing(true);
      setTimeout(() => setIsSyncing(false), 2000);
    }, 15000);
    return () => clearInterval(interval);
  }, [isLoginPage]);

  if (isLoginPage) return <>{children}</>;

  return (
    <>
      {/* LoadingScreen is OUTSIDE the opacity wrapper so it's always visible */}
      {isLoading && <LoadingScreen onComplete={() => setIsLoading(false)} />}

      <div className={`min-h-screen bg-[#f8f9fb] text-gray-800 transition-opacity duration-700 ${isLoading ? 'opacity-0 pointer-events-none select-none' : 'opacity-100'}`}>
        <Sidebar />

        <div className="pl-64 flex flex-col min-h-screen relative">
          <EmergencyBanner />
          <Navbar />

          {/* Sync Indicator */}
          {isSyncing && (
            <div className="fixed top-24 right-8 z-[55] animate-in slide-in-from-right duration-500">
               <div className="bg-white/80 backdrop-blur-md px-4 py-2 rounded-xl border border-gray-100 shadow-xl flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-primary animate-ping" />
                  <span className="text-[9px] font-black text-gray-500 uppercase tracking-widest">Syncing Central Data...</span>
               </div>
            </div>
          )}

          <main className="flex-1 p-8 overflow-x-hidden">
            <div className="max-w-[1600px] mx-auto">
              {children}
            </div>
          </main>
          <NotificationToast />

          {/* Official Footer */}
          <footer className="px-8 py-6 border-t border-gray-100 flex justify-between items-center text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] bg-white">
            <div className="flex gap-8">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
                <span>CENTRAL GRID: CONNECTED</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                <span>UPTIME: 99.98%</span>
              </div>
              <div className="flex items-center gap-2 border-l border-gray-100 pl-8">
                <span className="text-gray-300">SERVER:</span>
                <span className="text-gray-500">ALPHA-PRO-01</span>
              </div>
            </div>
            <div>
              GOVT OF INDIA • SMART TRAFFIC COMMAND v2.5.0-BETA
            </div>
          </footer>
        </div>
      </div>
    </>
  );
};

const MainLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <AppProvider>
      <LayoutContent>{children}</LayoutContent>
    </AppProvider>
  );
};

export default MainLayout;
