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
      <div className="flex flex-col h-full animate-in slide-in-from-right duration-500">
        
        {/* Navigation Header */}
        <div className="flex items-center gap-4 mb-8">
          <button 
            onClick={() => navigate('/')}
            className="p-3 bg-white border border-slate-100 rounded-2xl shadow-sm text-slate-500 hover:text-brand-blue hover:translate-x-[-4px] transition-all"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <div>
            <h2 className="text-3xl font-extrabold text-brand-navy">Exchange Items</h2>
            <p className="text-slate-400 font-medium">Replace items with new sizes or different products</p>
          </div>
        </div>

        <div className="flex-1 flex gap-8 min-h-0 overflow-hidden">
          
          {/* Main Content Area */}
          <div className="flex-[7] flex flex-col gap-6">
            
            {/* Search Bar Container */}
            <div className="glass-card p-8">
              <label className="block text-[11px] font-bold tracking-widest uppercase text-slate-400 mb-4 text-center">Locate Original Transaction</label>
              <div className="flex gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input 
                    type="text" 
                    placeholder="Order # or SKU"
                    value={saleRef}
                    onChange={(e) => setSaleRef(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue transition-all font-bold text-brand-navy"
                  />
                </div>
                <button 
                  onClick={() => setIsSearched(true)}
                  className="px-8 py-4 bg-brand-navy text-white rounded-2xl font-bold shadow-lg shadow-brand-navy/20 hover:scale-105 active:scale-95 transition-all outline-none"
                >
                  Locate Sale
                </button>
              </div>
            </div>

            {/* Step-by-Step Flow UI Preview */}
            <div className="flex items-center justify-between gap-8 mb-4 px-10">
                <div className="flex flex-col items-center gap-3">
                    <div className="w-12 h-12 bg-brand-blue text-white rounded-full flex items-center justify-center font-bold text-lg shadow-lg shadow-brand-blue/10">1</div>
                    <span className="text-[10px] font-extrabold uppercase text-brand-navy tracking-widest">Identify Original Item</span>
                </div>
                <div className="flex-1 h-1 bg-slate-100 rounded-full relative overflow-hidden">
                    <div className="absolute inset-y-0 left-0 w-1/3 bg-brand-blue"></div>
                </div>
                <div className="flex flex-col items-center gap-3 opacity-30">
                    <div className="w-12 h-12 bg-white border border-slate-100 text-brand-navy rounded-full flex items-center justify-center font-bold text-lg">2</div>
                    <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-widest">Select Replacement</span>
                </div>
                <div className="flex-1 h-1 bg-slate-100 rounded-full"></div>
                <div className="flex flex-col items-center gap-3 opacity-30">
                    <div className="w-12 h-12 bg-white border border-slate-100 text-brand-navy rounded-full flex items-center justify-center font-bold text-lg text-slate-400">3</div>
                    <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-widest">Finalize & Pay Balance</span>
                </div>
            </div>

            {/* Results/Item Selection Area */}
            {isSearched ? (
              <div className="glass-card flex-1 flex flex-col min-h-0 overflow-hidden">
                <div className="p-8 border-b border-slate-50 flex items-center justify-between bg-slate-100/10">
                  <span className="text-sm font-bold text-brand-navy tracking-wider">Sale #ORD-99238 • 29 Mar 2024</span>
                  <span className="text-xs font-bold px-3 py-1 bg-white border border-slate-200 text-slate-500 rounded-full">Items eligible for exchange</span>
                </div>
                
                <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
                  {mockItems.map(item => (
                    <div key={item.id} className="p-6 bg-white rounded-[24px] border border-slate-50 flex items-center justify-between hover:border-brand-blue/20 transition-all cursor-pointer group shadow-sm hover:translate-x-1">
                      <div className="flex items-center gap-5">
                        <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center group-hover:bg-brand-blue/10 transition-colors">
                           <RefreshCw className="w-8 h-8 text-brand-blue/20 group-hover:text-brand-blue/50 transition-colors" />
                        </div>
                        <div>
                          <p className="font-extrabold text-brand-navy text-lg">{item.name}</p>
                          <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Original Unit Price: £{item.price.toFixed(2)}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="font-extrabold text-brand-navy text-xl">£{item.price.toFixed(2)}</span>
                        <ArrowRightCircle className="w-8 h-8 text-brand-blue opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-10 opacity-30">
                <RefreshCw className="w-14 h-14 text-slate-400 animate-[spin_5s_linear_infinite]" />
                <p className="font-bold text-slate-400 tracking-widest uppercase text-sm mt-6">Awaiting Sale Lookup</p>
              </div>
            )}

          </div>

          {/* Balance/Action Summary */}
          <div className="flex-[3] flex flex-col bg-white rounded-[32px] shadow-premium p-8 overflow-hidden">
             <h3 className="text-xl font-extrabold text-brand-navy mb-8 border-b border-slate-50 pb-4">Exchange Summary</h3>
             
             <div className="space-y-6">
                <div className="p-6 bg-slate-50 border border-slate-100 rounded-2xl">
                  <div className="flex justify-between mb-4">
                    <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">Original Value</span>
                    <span className="text-sm font-bold text-brand-navy">£0.00</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">New Items</span>
                    <span className="text-sm font-bold text-brand-navy">£0.00</span>
                  </div>
                </div>

                <div className="text-center p-8 bg-brand-blue/5 border border-brand-blue/10 rounded-3xl mb-8">
                  <p className="text-xs font-bold text-brand-blue uppercase tracking-widest mb-1 font-extrabold">Balance Due</p>
                  <p className="text-5xl font-black text-brand-navy tracking-tight">£0.00</p>
                </div>

                <div className="space-y-4 p-4 border border-slate-100 rounded-3xl bg-brand-orange/5">
                   <div className="flex gap-4">
                    <AlertTriangle className="w-6 h-6 text-brand-orange shrink-0" />
                    <div>
                        <p className="text-xs font-black uppercase tracking-tight text-brand-orange">Exchange Policy</p>
                        <p className="text-[11px] font-bold text-slate-500 leading-snug mt-1">
                            Ensure all original tags remain attached. Exchanges must be completed within 30 days of purchase.
                        </p>
                    </div>
                   </div>
                </div>
             </div>

             <div className="mt-auto pt-8 border-t border-slate-50">
                <button 
                  disabled={true}
                  className="w-full py-5 bg-brand-blue text-white rounded-3xl font-extrabold text-lg shadow-xl shadow-brand-blue/10 hover:scale-[1.02] active:scale-95 disabled:opacity-20 disabled:pointer-events-none transition-all flex items-center justify-center gap-3"
                >
                  Finalize Exchange
                  <ArrowRightCircle className="w-6 h-6" />
                </button>
             </div>
          </div>

        </div>

      </div>
    </TerminalLayout>
  );
}
