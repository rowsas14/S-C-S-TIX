import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import TerminalLayout from '../../../layouts/TerminalLayout';
import { ChevronLeft, Search, RotateCcw, AlertTriangle, CheckCircle2 } from 'lucide-react';

export default function Returns() {
  const navigate = useNavigate();
  const [saleRef, setSaleRef] = useState('');
  const [isSearched, setIsSearched] = useState(false);
  
  // Mock search results
  const mockItems = [
    { id: 1, name: "Stadium Scarf - Edition 2024", price: 25.00, qty: 1 },
    { id: 2, name: "Chelsea FC Classic Home Shirt", price: 75.00, qty: 1 }
  ];

  return (
    <TerminalLayout>
      <div className="flex flex-col h-full animate-in slide-in-from-right-10 duration-500 bg-bg-canvas">
        
        {/* Navigation Header - Research-Backed Professional */}
        <div className="flex items-center gap-6 mb-10">
          <button 
            onClick={() => navigate('/pos')}
            className="w-14 h-14 flex items-center justify-center bg-white border border-slate-200 rounded-2xl shadow-sm text-slate-500 hover:text-brand-primary active:scale-95 transition-all"
          >
            <ChevronLeft className="w-8 h-8" />
          </button>
          <div>
            <h2 className="text-4xl font-black text-brand-navy tracking-tight">Merchandise Returns</h2>
            <p className="text-slate-400 font-black text-[11px] uppercase tracking-[0.3em] mt-1">Transaction Audit & Refund Processing</p>
          </div>
        </div>

        <div className="flex-1 flex gap-10 min-h-0 overflow-hidden">
          
          {/* Main Content Area */}
          <div className="flex-[7] flex flex-col gap-10">
            
            {/* Search Bar Container */}
            <div className="bg-white p-10 rounded-[40px] border border-slate-200 shadow-sm">
              <label className="block text-[11px] font-black tracking-[0.3em] uppercase text-slate-400 mb-6 ml-6">Transaction Identification</label>
              <div className="flex gap-4">
                <div className="relative flex-1 group">
                  <Search className="absolute left-8 top-1/2 -translate-y-1/2 w-6 h-6 text-slate-300 group-focus-within:text-brand-primary transition-colors" />
                  <input 
                    type="text" 
                    placeholder="Scan Receipt or Enter Sale Reference (e.g. SAL-2024...)"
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

            {/* Results Section */}
            {isSearched ? (
              <div className="bg-white flex-1 flex flex-col min-h-0 rounded-[40px] border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-10 border-b border-slate-100 flex items-center justify-between bg-slate-50/30">
                  <div>
                    <span className="text-sm font-black text-brand-navy uppercase tracking-[0.2em]">Sale Record #ORD-99238</span>
                    <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Processed: 29 Mar 2024 • Terminal Node-01</div>
                  </div>
                  <span className="text-[11px] font-black px-5 py-2.5 bg-brand-success text-black rounded-xl uppercase tracking-widest border border-brand-success/30">Verified Transaction</span>
                </div>
                
                <div className="flex-1 overflow-y-auto p-10 space-y-6 no-scrollbar">
                  <label className="block text-[11px] font-black tracking-[0.3em] uppercase text-slate-400 mb-2">Eligible Line Items</label>
                  {mockItems.map(item => (
                    <div key={item.id} className="p-8 bg-slate-50/50 rounded-[32px] border-2 border-transparent flex items-center justify-between hover:border-brand-primary/20 hover:bg-white transition-all cursor-pointer group shadow-sm">
                      <div className="flex items-center gap-6">
                        <div className="w-8 h-8 rounded-xl border-4 border-slate-200 group-hover:border-brand-primary transition-all"></div>
                        <div>
                          <p className="text-xl font-black text-brand-navy leading-tight">{item.name}</p>
                          <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mt-2">Inventory Qty: {item.qty} • £{item.price.toFixed(2)} unit</p>
                        </div>
                      </div>
                      <span className="text-2xl font-black text-brand-navy tabular-nums">£{item.price.toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                <div className="p-8 bg-brand-secondary/5 border-t border-brand-secondary/10 mt-auto">
                  <div className="flex items-center gap-4 text-brand-secondary">
                    <AlertTriangle className="w-6 h-6 shrink-0" />
                    <p className="text-xs font-black uppercase tracking-widest leading-relaxed">System Audit: Ensure physical item condition matches "Restockable" criteria before finalizing.</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-10 opacity-30 gap-8">
                <div className="w-24 h-24 bg-slate-50 border-2 border-slate-100 rounded-[40px] flex items-center justify-center">
                   <RotateCcw className="w-10 h-10 text-slate-200" strokeWidth={1.5} />
                </div>
                <p className="font-black text-slate-400 tracking-[0.3em] uppercase text-sm">Awaiting Order Scan</p>
              </div>
            )}

          </div>

          {/* Refund Summary Sidebar - High Visibility */}
          <div className="flex-[3] flex flex-col bg-white rounded-[40px] shadow-sm border border-slate-200 p-10 overflow-hidden">
             <h3 className="text-2xl font-black text-brand-navy mb-10 border-b border-slate-100 pb-6 tracking-tight">Audit Summary</h3>
             
             <div className="space-y-10">
                <div className="text-center p-8 bg-slate-50 border-2 border-slate-100 rounded-[32px]">
                  <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em] mb-4">Total Refund Value</p>
                  <p className="text-6xl font-black text-brand-navy tabular-nums">£0.00</p>
                </div>

                <div className="space-y-4">
                  <label className="block text-[11px] font-black tracking-[0.3em] uppercase text-slate-400 ml-4">Return Justification</label>
                  <select className="w-full p-6 bg-slate-50 border-3 border-transparent rounded-[24px] text-sm font-black text-brand-navy focus:bg-white focus:border-brand-primary transition-all outline-none appearance-none">
                    <option>Select Reason...</option>
                    <option>Product Defective</option>
                    <option>Sizing/Fit Issue</option>
                    <option>Changed Mind</option>
                    <option>Incorrect Item Sent</option>
                  </select>
                </div>

                <div className="space-y-4">
                  <label className="block text-[11px] font-black tracking-[0.3em] uppercase text-slate-400 ml-4">Refund Methodology</label>
                  <div className="grid grid-cols-2 gap-4">
                    <button className="p-6 border-3 border-brand-primary bg-brand-primary/10 text-brand-primary rounded-[24px] font-black text-xs uppercase tracking-widest shadow-sm">Card Ref</button>
                    <button className="p-6 border-3 border-transparent bg-slate-50 text-slate-400 rounded-[24px] font-black text-xs uppercase tracking-widest hover:bg-slate-100 transition-all">Store Cred</button>
                  </div>
                </div>
             </div>

             <div className="mt-auto pt-10 border-t border-slate-100">
                <button 
                  disabled={!isSearched}
                  className="w-full py-8 bg-brand-primary text-white rounded-[32px] font-black text-xl uppercase tracking-[0.2em] shadow-2xl shadow-brand-primary/30 hover:brightness-110 active:scale-95 disabled:opacity-30 disabled:pointer-events-none transition-all flex items-center justify-center gap-4"
                >
                  Confirm Refund
                  <CheckCircle2 className="w-7 h-7" />
                </button>
             </div>
          </div>

        </div>

      </div>
    </TerminalLayout>
  );
}
