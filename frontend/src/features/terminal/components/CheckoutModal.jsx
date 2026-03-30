import React, { useState, useEffect } from 'react';
import { X, CreditCard, Banknote, Calculator, CheckCircle2, ChevronRight, AlertCircle } from 'lucide-react';

export default function CheckoutModal({ isOpen, onClose, total, onComplete, loading, initialMethod }) {
  const [method, setMethod] = useState(null); // 'cash' or 'card'
  const [amountTendered, setAmountTendered] = useState('');
  const [changeDue, setChangeDue] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setMethod(initialMethod);
      setAmountTendered('');
    }
  }, [isOpen, initialMethod]);

  useEffect(() => {
    if (method === 'cash') {
      const tendered = parseFloat(amountTendered) || 0;
      setChangeDue(Math.max(0, tendered - total));
    }
  }, [amountTendered, total, method]);

  const handleNumberClick = (num) => {
    setAmountTendered(prev => prev + num);
  };

  const handleClear = () => setAmountTendered('');

  const handleBackspacing = () => {
    setAmountTendered(prev => prev.slice(0, -1));
  };

  const handleSubmit = () => {
    const paymentAmount = method === 'cash' ? parseFloat(amountTendered) || 0 : total;
    
    if (method === 'cash' && paymentAmount < total) {
       return; // Should show error
    }

    onComplete([{ method, amount: total }]);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 font-sans">
      <div className="bg-white w-full max-w-2xl rounded-[40px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="p-8 flex items-center justify-between border-b border-slate-50 bg-slate-50/30">
          <div>
            <h2 className="text-2xl font-black text-brand-navy tracking-tight">Complete Payment</h2>
            <p className="text-slate-400 font-bold text-sm uppercase tracking-widest mt-1">Select payment method to finalize</p>
          </div>
          <button onClick={onClose} className="p-3 bg-white text-slate-400 hover:text-red-500 rounded-2xl shadow-sm border border-slate-100 transition-all">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex flex-col md:flex-row h-full max-h-[70vh]">
          
          {/* Left: Methods & Summary */}
          <div className="flex-1 p-8 space-y-8 border-r border-slate-50">
            <div className="bg-brand-navy rounded-[30px] p-8 text-white shadow-xl shadow-brand-navy/20">
              <span className="text-white/60 font-black text-xs uppercase tracking-[0.2em]">Total Due</span>
              <div className="text-5xl font-black mt-2">£{total.toFixed(2)}</div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <button 
                onClick={() => setMethod('card')}
                className={`flex flex-col items-center justify-center p-6 rounded-[32px] border-2 transition-all gap-3
                  ${method === 'card' ? 'bg-brand-blue border-brand-blue text-white shadow-lg shadow-brand-blue/20' : 'bg-white border-slate-100 text-slate-400 hover:border-brand-blue/30'}`}
              >
                <CreditCard className="w-8 h-8" />
                <span className="font-black uppercase tracking-widest text-xs">Card Payment</span>
              </button>

              <button 
                onClick={() => setMethod('cash')}
                className={`flex flex-col items-center justify-center p-6 rounded-[32px] border-2 transition-all gap-3
                  ${method === 'cash' ? 'bg-emerald-500 border-emerald-500 text-white shadow-lg shadow-emerald-500/20' : 'bg-white border-slate-100 text-slate-400 hover:border-emerald-500/30'}`}
              >
                <Banknote className="w-8 h-8" />
                <span className="font-black uppercase tracking-widest text-xs">Cash Payment</span>
              </button>
            </div>

            {method === 'card' && (
              <div className="bg-slate-50 rounded-[30px] p-6 flex items-center gap-4 animate-in fade-in slide-in-from-bottom-2">
                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm text-brand-blue">
                   <CreditCard className="w-6 h-6" />
                </div>
                <div>
                  <div className="font-black text-brand-navy">Terminal Connection Active</div>
                  <div className="text-xs font-bold text-slate-400">Insert or Tap card to complete</div>
                </div>
              </div>
            )}
          </div>

          {/* Right: Cash Input (Only visible if Cash selected) */}
          {method === 'cash' ? (
            <div className="flex-1 bg-slate-50/50 p-8 flex flex-col justify-between animate-in slide-in-from-right-4">
              <div>
                <div className="space-y-4 mb-6">
                  <div className="flex flex-col">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1 mb-2">Amount Tendered</label>
                    <div className="bg-white rounded-2xl border-2 border-slate-100 p-4 text-3xl font-black text-brand-navy shadow-inner flex items-center justify-between">
                       <span>£</span>
                       <span>{amountTendered || '0.00'}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between px-2">
                    <span className="text-sm font-bold text-slate-400">Change Due:</span>
                    <span className="text-xl font-black text-emerald-500">£{changeDue.toFixed(2)}</span>
                  </div>
                </div>

                {/* Keypad */}
                <div className="grid grid-cols-3 gap-2">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, '.', 0].map(n => (
                    <button 
                      key={n}
                      onClick={() => handleNumberClick(n)}
                      className="h-14 bg-white rounded-2xl font-black text-xl text-brand-navy shadow-sm hover:bg-slate-50 active:scale-95 transition-all border border-slate-100"
                    >
                      {n}
                    </button>
                  ))}
                  <button 
                    onClick={handleBackspacing}
                    className="h-14 bg-white rounded-2xl font-black text-slate-400 shadow-sm flex items-center justify-center border border-slate-100"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>
                <button onClick={handleClear} className="w-full mt-2 text-[10px] font-black uppercase tracking-[0.2em] text-slate-300 hover:text-red-400 transition-colors">Clear All</button>
              </div>
            </div>
          ) : (
            <div className="flex-1 bg-slate-50/50 p-8 flex flex-col items-center justify-center text-center gap-4 opacity-30 select-none">
              <Calculator className="w-16 h-16 text-slate-300" strokeWidth={1} />
              <p className="text-slate-400 font-bold max-w-[200px]">Select a payment method to continue with checkout</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-8 bg-white border-t border-slate-50 flex gap-4">
           <button 
             disabled={loading || !method || (method === 'cash' && (parseFloat(amountTendered) || 0) < total)}
             onClick={handleSubmit}
             className="flex-1 bg-brand-orange text-white h-20 rounded-[30px] font-black text-xl flex items-center justify-center gap-3 shadow-xl shadow-brand-orange/20 active:scale-[0.98] transition-all disabled:opacity-20 disabled:grayscale"
           >
              {loading ? (
                <div className="w-8 h-8 border-4 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <CheckCircle2 className="w-8 h-8" />
                  <span>COMPLETE SALE</span>
                </>
              )}
           </button>
        </div>
      </div>
    </div>
  );
}
