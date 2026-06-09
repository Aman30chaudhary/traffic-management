"use client";

import React, { useState } from 'react';
import { Shield, Lock, User, Terminal, ArrowRight } from 'lucide-react';
import { useRouter } from 'next/navigation';

const LoginPage = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    // Official Dummy Credentials
    setTimeout(() => {
      const isValid = (username === 'ADMIN-GOV-01' && password === 'TRAFFIC-AI-2026') || 
                      (username === 'ADMIN-GOV-01' && password === 'ADMIN-GOV-01');

      if (isValid) {
        localStorage.setItem('isLoggedIn', 'true');
        window.location.href = '/'; // Force a full reload to ensure MainLayout state updates
      } else {
        setError('INVALID PROTOCOL: Access Denied by Central Grid');
        setIsLoading(false);
      }
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-[#f8f9fb] flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background HUD Elements */}
      <div className="absolute inset-0 opacity-[0.02] pointer-events-none" 
           style={{ backgroundImage: 'radial-gradient(#d32f2f 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
      
      <div className="w-full max-w-md relative z-10 space-y-8">
        <div className="text-center space-y-4">
          <div className="w-20 h-20 bg-white rounded-[32px] flex items-center justify-center border-2 border-primary/20 shadow-xl mx-auto mb-6">
            <Shield className="text-primary w-10 h-10" />
          </div>
          <h1 className="text-3xl font-black text-gray-800 tracking-tighter uppercase">NITS Access</h1>
          <p className="text-[10px] text-primary font-black tracking-[0.5em] opacity-60 uppercase">National Intelligent Transport Systems</p>
        </div>

        <div className="bg-white p-10 rounded-[40px] border border-gray-100 shadow-2xl space-y-8">
          {error && (
            <div className="bg-red-50 border border-red-100 p-4 rounded-2xl flex items-center gap-3 animate-in fade-in zoom-in-95 duration-300">
              <Shield className="w-4 h-4 text-primary" />
              <p className="text-[10px] font-black text-primary uppercase tracking-widest">{error}</p>
            </div>
          )}
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Officer ID</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-gray-400 group-focus-within:text-primary transition-colors" />
                </div>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="block w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold text-gray-800 outline-none focus:border-primary/30 focus:bg-white transition-all"
                  placeholder="GOV-XXXX-X"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Access Protocol</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-400 group-focus-within:text-primary transition-colors" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold text-gray-800 outline-none focus:border-primary/30 focus:bg-white transition-all"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-4 bg-primary text-white rounded-2xl font-black text-sm uppercase tracking-[0.2em] shadow-lg shadow-primary/20 hover:bg-red-700 transition-all flex items-center justify-center gap-3 group relative overflow-hidden"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  Engage System
                  <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                </>
              )}
            </button>

            {/* Dev Hint */}
            <div className="mt-4 p-3 bg-gray-50 rounded-xl border border-dashed border-gray-200 text-center">
              <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-2">Internal Testing Protocol</p>
              <div className="flex justify-center gap-4">
                <button 
                  type="button"
                  onClick={() => { setUsername('ADMIN-GOV-01'); setPassword('TRAFFIC-AI-2026'); }}
                  className="text-[9px] font-black text-primary hover:underline uppercase tracking-widest"
                >
                  Auto-fill Credentials
                </button>
              </div>
            </div>
          </form>

          <div className="flex items-center gap-4 text-[8px] font-black text-gray-400 uppercase tracking-widest pt-4 border-t border-gray-50">
            <div className="flex items-center gap-2">
              <Terminal className="w-3 h-3" />
              Secure Auth Enabled
            </div>
            <div className="ml-auto flex items-center gap-2">
              <div className="w-1 h-1 rounded-full bg-success animate-pulse" />
              Server: Alpha_01
            </div>
          </div>
        </div>

        <div className="text-center">
          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">
            Restricted Area • Unauthorized Access Prohibited
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
