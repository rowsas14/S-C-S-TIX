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
            <h2 className="text-3xl font-extrabold text-brand-navy">Process Return</h2>
            <p className="text-slate-400 font-medium">Issue refunds for customer purchases</p>
          </div>
        </div>

        <div className="flex-1 flex gap-8 min-h-0 overflow-hidden">
          
          {/* Main Content Area */}
          <div className="flex-[7] flex flex-col gap-6">
            
            {/* Search Bar Container */}
            <div className="glass-card p-8">
              <label className="block text-[11px] font-bold tracking-widest uppercase text-slate-400 mb-4">Search Sale Record</label>
              <div className="flex gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input 
                    type="text" 
                    placeholder="Enter Order # or Receipt Reference"
                    value={saleRef}
                    onChange={(e) => setSaleRef(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue transition-all font-bold text-brand-navy"
                  />
                </div>
                <button 
                  onClick={() => setIsSearched(true)}
                  className="px-8 py-4 bg-brand-navy text-white rounded-2xl font-bold shadow-lg shadow-brand-navy/20 hover:scale-105 active:scale-95 transition-all"
                >
                  Locate Sale
                </button>
              </div>
            </div>

            {/* Results Section */}
            {isSearched ? (
              <div className="glass-card flex-1 flex flex-col min-h-0">
                <div className="p-8 border-b border-slate-50 flex items-center justify-between">
                  <span className="text-sm font-bold text-brand-navy uppercase tracking-wider">Sale #ORD-99238 • 29 Mar 2024</span>
                  <span className="text-xs font-bold px-3 py-1 bg-green-50 text-green-600 rounded-full">Transaction Verified</span>
                </div>
                
                <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
                  {mockItems.map(item => (
                    <div key={item.id} className="p-4 bg-slate-50/50 rounded-2xl border border-slate-50 flex items-center justify-between hover:border-brand-blue/20 transition-all cursor-pointer group">
                      <div className="flex items-center gap-4">
                        <div className="w-4 h-4 rounded border-2 border-slate-200 group-hover:border-brand-blue transition-all"></div>
                        <div>
                          <p className="font-bold text-brand-navy">{item.name}</p>
                          <p className="text-xs font-bold text-slate-400">Qty: {item.qty} • £{item.price.toFixed(2)} each</p>
                        </div>
                      </div>
                      <span className="font-extrabold text-brand-navy">£{item.price.toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                <div className="p-8 bg-slate-50 border-t border-slate-100 mt-auto rounded-b-[32px]">
                  <div className="flex items-center gap-3 text-brand-orange">
                    <AlertTriangle className="w-5 h-5 shrink-0" />
                    <p className="text-sm font-bold">Only items marked as "Verified" are eligible for automated return processing.</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-10 opacity-40">
                <RotateCcw className="w-16 h-16 text-slate-300 mb-4" />
                <p className="font-bold text-slate-400 tracking-wide uppercase text-sm">Waiting for order search...</p>
              </div>
            )}

          </div>

          {/* Refund Summary Sidebar */}
          <div className="flex-[3] flex flex-col bg-white rounded-[32px] shadow-premium p-8 overflow-hidden">
             <h3 className="text-xl font-extrabold text-brand-navy mb-8 border-b border-slate-50 pb-4">Refund Summary</h3>
             
             <div className="space-y-6">
                <div className="text-center p-6 bg-brand-orange/5 border border-brand-orange/10 rounded-2xl mb-8">
                  <p className="text-xs font-bold text-brand-orange uppercase tracking-widest mb-1">Estimated Refund</p>
                  <p className="text-4xl font-extrabold text-brand-navy">£0.00</p>
                </div>

                <div className="space-y-4">
                  <label className="block text-[11px] font-bold tracking-widest uppercase text-slate-400">Reason for Return</label>
                  <select className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-blue/20">
                    <option>Select Reason...</option>
                    <option>Product Defective</option>
                    <option>Sizing/Fit Issue</option>
                    <option>Changed Mind</option>
                    <option>Incorrect Item Sent</option>
                  </select>
                </div>

                <div className="space-y-4">
                  <label className="block text-[11px] font-bold tracking-widest uppercase text-slate-400">Refund Method</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button className="p-4 border-2 border-brand-blue bg-brand-blue/5 text-brand-blue rounded-2xl font-bold text-xs shadow-sm">Card</button>
                    <button className="p-4 border border-slate-100 hover:border-brand-blue/30 text-slate-400 rounded-2xl font-bold text-xs transition-all">Store Credit</button>
                  </div>
                </div>
             </div>

             <div className="mt-auto pt-8 border-t border-slate-50">
                <button 
                  disabled={!isSearched}
                  className="w-full py-5 bg-brand-orange text-white rounded-3xl font-extrabold text-lg shadow-xl shadow-brand-orange/20 hover:scale-[1.02] active:scale-95 disabled:opacity-30 disabled:pointer-events-none transition-all flex items-center justify-center gap-3"
                >
                  Confirm Refund
                  <CheckCircle2 className="w-6 h-6" />
                </button>
             </div>
          </div>

        </div>

      </div>
    </TerminalLayout>
  );
}
