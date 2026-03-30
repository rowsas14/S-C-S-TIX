import React from 'react';
import { Bell, Settings, Search, User, ChevronDown, ChevronLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const POSHeader = ({ title = "S-C-S-TIX", onToggleCatalog }) => {
  const navigate = useNavigate();
  return (
    <header className="h-20 flex items-center justify-between px-8 bg-white rounded-b-[32px] shadow-sm flex-shrink-0 z-50">
      <div className="flex items-center gap-4">
        <button 
          onClick={() => navigate('/')}
          className="group flex items-center justify-center w-10 h-10 bg-slate-50 text-slate-400 hover:bg-brand-blue/10 hover:text-brand-blue rounded-full transition-all border border-slate-100/50"
        >
          <ChevronLeft className="w-6 h-6 group-hover:-translate-x-0.5 transition-transform" />
        </button>
        <h1 className="text-xl font-extrabold tracking-tight text-brand-orange">{title}</h1>
        
      </div>
    
    <div className="flex items-center gap-4">
      <button className="p-2 text-slate-400 hover:text-brand-blue hover:bg-slate-50 rounded-xl transition-all">
        <Bell className="w-5 h-5" />
      </button>
      <button className="p-2 text-slate-400 hover:text-brand-blue hover:bg-slate-50 rounded-xl transition-all">
        <Settings className="w-5 h-5" />
      </button>
      
      <div className="h-8 w-[1px] bg-slate-100 mx-2" />
      
      <div className="flex items-center gap-3 pl-2 cursor-pointer group">
        <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center overflow-hidden border-2 border-white shadow-sm group-hover:border-brand-blue/20 transition-all">
          <User className="w-5 h-5 text-slate-400" />
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-bold text-brand-navy leading-none">Marcus</span>
          <span className="text-[10px] font-bold text-slate-400 tracking-wider">CASHIER #202</span>
        </div>
        <ChevronDown className="w-4 h-4 text-slate-300 ml-1" />
      </div>

      </div>
    </header>
  );
};

export const SearchBar = ({ inputRef, value, onChange }) => {
  return (
    <div className="flex items-center gap-6 py-6 px-10 flex-1 bg-white border-b border-slate-100/60 transition-all duration-300">
      {/* Dynamic Search Bar Container */}
      <div className="relative flex-1 group">
        <div className="absolute left-6 top-1/2 -translate-y-1/2 flex items-center gap-3">
          <Search className="w-6 h-6 text-slate-300 group-focus-within:text-brand-orange transition-colors" />
          <div className="w-[1px] h-4 bg-slate-200" />
        </div>
        
        <input 
          type="text" 
          ref={inputRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="SCAN BARCODE OR SEARCH PRODUCT..."
          className="w-full bg-slate-50 border-2 border-slate-100/50 rounded-[28px] py-5 pl-16 pr-6 text-sm font-black tracking-widest text-brand-navy placeholder:text-slate-300 focus:outline-none focus:border-brand-orange/30 focus:bg-white focus:ring-8 focus:ring-brand-orange/5 transition-all shadow-inner"
        />

        {/* Status Badge inside Search */}
        <div className="absolute right-6 top-1/2 -translate-y-1/2 hidden md:flex items-center gap-2 px-3 py-1.5 bg-brand-orange/10 border border-brand-orange/20 rounded-full">
          <div className="w-1.5 h-1.5 rounded-full bg-brand-orange animate-pulse" />
          <span className="text-[9px] font-black text-brand-orange uppercase tracking-widest">Scan Mode Active</span>
        </div>
      </div>
    </div>
  );
};
