import React from 'react';
import { Search, Bell, HelpCircle, Monitor } from 'lucide-react';

export default function TerminalLayout({ children, user = "Marcus", todaySales = "4,280.50" }) {
  return (
    <div className="h-screen overflow-hidden bg-bg-canvas flex flex-col font-sans text-brand-navy selection:bg-brand-primary selection:text-white">
      
      {/* Header - Research-Backed Professional */}
      <header className="px-10 py-10 flex items-center justify-between gap-6 border-b border-slate-100 bg-white/40 backdrop-blur-sm">
        <div>
          <h1 className="text-4xl font-black tracking-tight text-brand-navy">What would you like to achieve today?</h1>
          <p className="text-slate-400 font-black text-[11px] uppercase tracking-[0.3em] mt-2 italic shadow-slate-100">Audit Protocol: Active | Node: POS-Terminal-7721</p>
        </div>
        
        <div className="flex items-center gap-5">
          {/* Action Buttons */}
          <button className="w-14 h-14 bg-white border border-slate-200 rounded-2xl shadow-sm text-slate-400 hover:text-brand-primary hover:border-brand-primary/20 transition-all active:scale-95">
            <Bell className="w-6 h-6 mx-auto" />
          </button>
          <button className="w-14 h-14 bg-white border border-slate-200 rounded-2xl shadow-sm text-slate-400 hover:text-brand-primary hover:border-brand-primary/20 transition-all active:scale-95">
            <HelpCircle className="w-6 h-6 mx-auto" />
          </button>
          <div className="h-10 w-px bg-slate-200 mx-2" />
          <div className="w-14 h-14 bg-brand-primary/10 border border-brand-primary/20 rounded-2xl flex items-center justify-center text-brand-primary shadow-inner">
            <Monitor className="w-6 h-6" />
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 px-10 pb-24 overflow-hidden flex flex-col mt-10">
        {children}
      </main>

      {/* Status Footer - High Visibility Audit Strip */}
      <footer className="fixed bottom-0 left-0 right-0 h-16 bg-white border-t border-slate-200 flex items-center px-10 text-[11px] font-black tracking-[0.3em] uppercase text-slate-400 shadow-[0_-10px_20px_rgba(0,0,0,0.02)]">
        <div className="flex items-center gap-3 mr-auto group cursor-default">
          <div className="w-2.5 h-2.5 rounded-full bg-brand-success shadow-lg shadow-brand-success/50 animate-pulse"></div>
          <span className="group-hover:text-brand-navy transition-colors">OPERATIONAL: {user}</span>
        </div>

        <div className="flex items-center gap-12 mx-auto">
          <div className="flex items-center gap-3">
            <Monitor className="w-4 h-4 text-slate-300" />
            <span>INSTANT SALES: <span className="text-brand-primary font-black">£{todaySales}</span></span>
          </div>
          <div className="h-4 w-px bg-slate-100" />
          <div className="flex items-center gap-3">
            <span>SHIFT DURATION: <span className="text-brand-navy font-black">4H 12M</span></span>
          </div>
        </div>

        <div className="flex items-center gap-10 ml-auto">
          <span className="hover:text-brand-primary cursor-help transition-colors border-b border-dotted border-slate-200">REPORTS</span>
          <span className="hover:text-brand-primary cursor-help transition-colors border-b border-dotted border-slate-200">DIAGNOSTICS</span>
          <span className="text-slate-300">|</span>
          <span>SYSTEM TIME: <span className="text-brand-navy font-black">11:27 UTC</span></span>
        </div>
      </footer>
    </div>
  );
}
