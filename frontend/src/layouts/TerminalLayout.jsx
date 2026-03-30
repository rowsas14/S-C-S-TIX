import React from 'react';
import { Search, Bell, HelpCircle, Monitor } from 'lucide-react';

export default function TerminalLayout({ children, user = "Marcus", todaySales = "4,280.50" }) {
  return (
    <div className="h-screen overflow-hidden bg-[#F8F9FB] flex flex-col font-sans text-brand-navy selection:bg-brand-blue selection:text-white">
      
      {/* Header */}
      <header className="px-4 md:px-8 py-4 md:py-6 flex flex-col md:flex-row items-center justify-between gap-4">
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-center md:text-left">What would you like to do today?</h1>
        
        <div className="flex items-center gap-4">
          {/* Action Buttons */}
          <button className="p-3 bg-white border border-slate-100 rounded-2xl shadow-sm text-slate-500 hover:text-brand-blue hover:bg-slate-50 transition-all">
            <Bell className="w-5 h-5" />
          </button>
          <button className="p-3 bg-white border border-slate-100 rounded-2xl shadow-sm text-slate-500 hover:text-brand-blue hover:bg-slate-50 transition-all">
            <HelpCircle className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 px-4 md:px-6 pb-20 overflow-hidden flex flex-col">
        {children}
      </main>

      {/* Status Footer */}
      <footer className="fixed bottom-0 left-0 right-0 h-14 bg-white border-t border-slate-100 flex items-center px-8 text-[11px] font-bold tracking-widest uppercase text-slate-400">
        <div className="flex items-center gap-2 mr-auto">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
          <span>WELCOME BACK, {user}</span>
        </div>

        <div className="flex items-center gap-8 mx-auto">
          <div className="flex items-center gap-2">
            <Monitor className="w-3.5 h-3.5 text-slate-300" />
            <span>TODAY'S SALES: <span className="text-brand-navy">£{todaySales}</span></span>
          </div>
          <div className="flex items-center gap-2">
            <span>TIME ACTIVE: <span className="text-brand-navy">4H 12M</span></span>
          </div>
        </div>

        <div className="flex items-center gap-6 ml-auto">
          <span className="hover:text-brand-blue cursor-pointer transition-colors">SYSTEM STATUS</span>
          <span className="hover:text-brand-blue cursor-pointer transition-colors">SUPPORT</span>
          <span>SESSION DURATION: <span className="text-brand-navy">8H 42M</span></span>
        </div>
      </footer>
    </div>
  );
}
