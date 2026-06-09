"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Camera, 
  BarChart3, 
  AlertOctagon, 
  Settings2, 
  Terminal,
  LogOut,
  ChevronRight,
  MapPin,
  Map as MapIcon,
  FileText,
  ShieldAlert
} from 'lucide-react';

const menuItems = [
  { icon: LayoutDashboard, label: 'Dashboard', href: '/' },
  { icon: MapPin, label: 'Cities Overview', href: '/cities' },
  { icon: MapIcon, label: 'Live Map', href: '/map' },
  { icon: Camera, label: 'Live Cameras', href: '/cameras' },
  { icon: AlertOctagon, label: 'Violations', href: '/violations' },
  { icon: BarChart3, label: 'Analytics', href: '/analytics' },
  { icon: FileText, label: 'Reports', href: '/reports' },
  { icon: Terminal, label: 'Control Panel', href: '/control' },
  { icon: Settings2, label: 'System Settings', href: '/settings' },
];

const Sidebar = () => {
  const pathname = usePathname();

  return (
    <aside 
      className="fixed left-0 top-0 h-screen w-64 bg-white border-r border-gray-100 z-50 flex flex-col shadow-sm"
    >
      {/* Logo Section */}
      <div className="p-8 border-b border-gray-50 bg-[#fbfbfb]">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-3 group cursor-pointer">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center shadow-lg shadow-primary/20 transition-all duration-300 group-hover:scale-105">
              <ShieldAlert className="text-white w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg font-black tracking-tighter text-gray-800 leading-none">
                TRAFFIC <span className="text-primary">AI</span>
              </h1>
              <p className="text-[10px] text-gray-400 font-bold tracking-[0.2em] uppercase mt-1">
                Govt of India
              </p>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-gray-100">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
              <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">System Secure</span>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 py-6 px-4 space-y-1 overflow-y-auto custom-scrollbar">
        {menuItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link 
              key={item.href} 
              href={item.href}
              className={`flex items-center justify-between p-3.5 rounded-xl transition-all duration-300 group ${
                isActive 
                  ? 'bg-primary text-white shadow-lg shadow-primary/20' 
                  : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <div className="flex items-center gap-3">
                <item.icon className={`w-5 h-5 ${isActive ? 'text-white' : 'group-hover:text-primary'}`} />
                <span className={`text-sm font-bold tracking-tight ${isActive ? 'text-white' : ''}`}>{item.label}</span>
              </div>
              {isActive && <ChevronRight className="w-4 h-4 text-white/50" />}
            </Link>
          );
        })}
      </nav>

      {/* User / Bottom Section */}
      <div className="p-6 border-t border-gray-50">
        <div className="bg-gray-50 p-4 rounded-2xl mb-4 border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full border-2 border-white shadow-sm overflow-hidden bg-white">
              <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="User" />
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-black text-gray-800 truncate">Cmdr. Stark</p>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest truncate">SYSTEM ADMIN</p>
            </div>
          </div>
        </div>
        
        <button className="w-full flex items-center gap-3 p-3 text-gray-400 hover:text-primary hover:bg-primary/5 rounded-xl transition-all duration-300 group">
          <LogOut className="w-5 h-5 transition-transform group-hover:translate-x-1" />
          <span className="text-sm font-bold tracking-tight">Log Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
