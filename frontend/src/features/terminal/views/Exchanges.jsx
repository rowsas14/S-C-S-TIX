import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import TerminalLayout from '../../../layouts/TerminalLayout';
import { ChevronLeft, Search, RefreshCw, AlertTriangle, ArrowRightCircle } from 'lucide-react';

export default function Exchanges() {
  const navigate = useNavigate();
  const [saleRef, setSaleRef] = useState('');
  const [isSearched, setIsSearched] = useState(false);
  
  const mockItems = [
    { id: 1, name: "Chelsea FC Classic Home Shirt - Large", price: 75.00, qty: 1 }
  ];

  return (
    <TerminalLayout>
      <div className="flex flex-col h-full animate-in slide-in-from-right-10 duration-500 bg-bg-canvas">
        
        {/* Navigation Header - Research-Backed High Contrast */}
        <div className="flex items-center gap-6 mb-10">
          <button 
            onClick={() => navigate('/pos')}
            className="w-14 h-14 flex items-center justify-center bg-white border border-slate-200 rounded-2xl shadow-sm text-slate-500 hover:text-brand-primary active:scale-95 transition-all"
          >
            <ChevronLeft className="w-8 h-8" />
          </button>
          <div>
            <h2 className="text-4xl font-black text-brand-navy tracking-tight">Product Exchange</h2>
            <p className="text-slate-400 font-black text-[11px] uppercase tracking-[0.3em] mt-1">Multi-Step Item Substitution Flow</p>
          </div>
        </div>

        <div className="flex-1 flex gap-10 min-h-0 overflow-hidden">
          
          {/* Main Content Area */}
          <div className="flex-[7] flex flex-col gap-10">
            
            {/* Search Bar Container */}
            <div className="bg-white p-10 rounded-[40px] border border-slate-200 shadow-sm">
              <label className="block text-[11px] font-black tracking-[0.3em] uppercase text-slate-400 mb-6 text-center">Locate Original Transaction For Audit</label>
              <div className="flex gap-4">
                <div className="relative flex-1 group">
                  <Search className="absolute left-8 top-1/2 -translate-y-1/2 w-6 h-6 text-slate-300 group-focus-within:text-brand-primary transition-colors" />
                  <input 
                    type="text" 
                    placeholder="Enter Order Reference # or Scan Barcode"
                    value={saleRef}
                    onChange={(e) => setSaleRef(e.target.value)}
                    className="w-full pl-18 pr-8 py-8 bg-slate-50 border-3 border-transparent rounded-[32px] focus:bg-white focus:border-brand-primary transition-all font-black text-brand-navy text-lg shadow-inner outline-none"
                  />
                </div>
                <button 
                  onClick={() => setIsSearched(true)}
                  className="px-12 py-8 bg-brand-primary text-white rounded-[32px] font-black text-sm uppercase tracking-widest shadow-2xl shadow-brand-primary/20 hover:brightness-110 active:scale-95 transition-all"
                >
                  Locate Sale
                </button>
              </div>
            </div>

            {/* Stepper UI - High Legibility */}
            <div className="flex items-center justify-between gap-10 mb-6 px-16">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-14 h-14 bg-brand-primary text-white rounded-full flex items-center justify-center font-black text-xl shadow-2xl shadow-brand-primary/20">1</div>
                    <span className="text-[11px] font-black uppercase text-brand-navy tracking-[0.2em]">Identification</span>
                </div>
                <div className="flex-1 h-1.5 bg-slate-100 rounded-full relative overflow-hidden">
                    <div className="absolute inset-y-0 left-0 w-1/3 bg-brand-primary"></div>
                </div>
                <div className="flex flex-col items-center gap-4 opacity-30">
                    <div className="w-14 h-14 bg-white border-2 border-slate-200 text-brand-navy rounded-full flex items-center justify-center font-black text-xl">2</div>
                    <span className="text-[11px] font-black uppercase text-slate-400 tracking-[0.2em]">Substitution</span>
                </div>
                <div className="flex-1 h-1.5 bg-slate-100 rounded-full"></div>
                <div className="flex flex-col items-center gap-4 opacity-30">
                    <div className="w-14 h-14 bg-white border-2 border-slate-200 text-brand-navy rounded-full flex items-center justify-center font-black text-xl text-slate-300">3</div>
                    <span className="text-[11px] font-black uppercase text-slate-400 tracking-[0.2em]">Reconciliation</span>
                </div>
            </div>

            {/* Results/Item Selection Area */}
            {isSearched ? (
              <div className="bg-white flex-1 flex flex-col min-h-0 overflow-hidden rounded-[40px] border border-slate-200 shadow-sm">
                <div className="p-10 border-b border-slate-100 flex items-center justify-between bg-slate-50/30">
                  <span className="text-sm font-black text-brand-navy uppercase tracking-[0.2em]">Sale #ORD-99238 • Audit Node: Terminal-01</span>
                  <span className="text-[11px] font-black px-5 py-2.5 bg-slate-100 text-slate-500 rounded-xl uppercase tracking-widest border border-slate-200">Eligible for Exchange</span>
                </div>
                
                <div className="flex-1 overflow-y-auto p-10 space-y-6 no-scrollbar">
                  <label className="block text-[11px] font-black tracking-[0.3em] uppercase text-slate-400 mb-2">Select Item to Return</label>
                  {mockItems.map(item => (
                    <div key={item.id} className="p-8 bg-slate-50/50 rounded-[32px] border-2 border-transparent flex items-center justify-between hover:border-brand-primary/20 hover:bg-white transition-all cursor-pointer group shadow-sm">
                      <div className="flex items-center gap-8">
                        <div className="w-16 h-16 bg-white border-2 border-slate-100 rounded-2xl flex items-center justify-center group-hover:bg-brand-primary/10 transition-all shadow-inner">
                           <RefreshCw className="w-8 h-8 text-slate-200 group-hover:text-brand-primary transition-colors" />
                        </div>
                        <div>
                          <p className="text-2xl font-black text-brand-navy leading-tight">{item.name}</p>
                          <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mt-2">Original Acquisition Unit: £{item.price.toFixed(2)}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-6">
                        <span className="text-3xl font-black text-brand-navy tabular-nums">£{item.price.toFixed(2)}</span>
                        <ArrowRightCircle className="w-10 h-10 text-brand-primary opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-10 opacity-30 gap-8">
                <div className="w-24 h-24 bg-slate-50 border-2 border-slate-100 rounded-[40px] flex items-center justify-center">
                   <RefreshCw className="w-10 h-10 text-slate-300 animate-[spin_8s_linear_infinite]" strokeWidth={1.5} />
                </div>
                <p className="font-black text-slate-400 tracking-[0.3em] uppercase text-sm mt-4">Awaiting Transaction Lookup</p>
              </div>
            )}

          </div>

          {/* Balance/Action Summary - Research-Backed Vertical Alignment */}
          <div className="flex-[3] flex flex-col bg-white rounded-[40px] shadow-sm border border-slate-200 p-10 overflow-hidden">
             <h3 className="text-2xl font-black text-brand-navy mb-10 border-b border-slate-100 pb-6 tracking-tight">Audit Summary</h3>
             
             <div className="space-y-10">
                <div className="p-8 bg-slate-50 border-2 border-slate-100 rounded-[32px] space-y-6">
                  <div className="flex justify-between items-center px-2">
                    <span className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Original Net</span>
                    <span className="text-base font-black text-brand-navy">£0.00</span>
                  </div>
                  <div className="flex justify-between items-center px-2">
                    <span className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">New Substitution</span>
                    <span className="text-base font-black text-brand-navy">£0.00</span>
                  </div>
                </div>

                <div className="text-center p-10 bg-brand-primary/5 border-2 border-brand-primary/10 rounded-[40px]">
                  <p className="text-[11px] font-black text-brand-primary uppercase tracking-[0.3em] mb-4">Reconciliation Balance</p>
                  <p className="text-6xl font-black text-brand-navy tabular-nums">£0.00</p>
                </div>

                <div className="space-y-4 p-8 border-2 border-brand-secondary/20 rounded-[32px] bg-brand-secondary/5">
                   <div className="flex gap-5">
                    <AlertTriangle className="w-8 h-8 text-brand-secondary shrink-0" />
                    <div>
                        <p className="text-[11px] font-black uppercase tracking-[0.2em] text-brand-secondary">Policy Compliance</p>
                        <p className="text-xs font-bold text-slate-500 leading-relaxed mt-2">
                            Exchanges must match the 30-day audit window. Verify tags & condition prior to commitment.
                        </p>
                    </div>
                   </div>
                </div>
             </div>

             <div className="mt-auto pt-10 border-t border-slate-100">
                <button 
                  disabled={true}
                  className="w-full py-8 bg-brand-primary text-white rounded-[32px] font-black text-xl uppercase tracking-[0.2em] shadow-2xl shadow-brand-primary/20 hover:brightness-110 active:scale-95 disabled:opacity-30 disabled:pointer-events-none transition-all flex items-center justify-center gap-4"
                >
                  Finalize Exchange
                  <ArrowRightCircle className="w-7 h-7" />
                </button>
             </div>
          </div>

        </div>

      </div>
    </TerminalLayout>
  );
}
