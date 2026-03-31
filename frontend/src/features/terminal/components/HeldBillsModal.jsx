import React from 'react';
import { 
  X, 
  Clock, 
  Play, 
  Trash2, 
  Receipt,
  AlertCircle
} from 'lucide-react';

export default function HeldBillsModal({ 
  isOpen, 
  onClose, 
  sales = [], 
  onResume 
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-brand-navy/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-2xl rounded-[32px] shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-300">
        
        {/* Header */}
        <div className="px-8 py-6 bg-white border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center">
              <Clock className="w-6 h-6 text-brand-secondary" />
            </div>
            <div>
              <h2 className="text-xl font-black text-brand-navy uppercase tracking-tight">Held Transactions</h2>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                {sales.length} Bills Currently Suspended
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 hover:bg-slate-100 hover:text-brand-navy transition-all active:scale-95"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8 no-scrollbar max-h-[60vh]">
          {sales.length > 0 ? (
            <div className="space-y-4">
              {sales.map((sale) => (
                <div 
                  key={sale.id}
                  className="group bg-slate-50 border border-slate-100 rounded-[24px] p-6 flex items-center justify-between hover:bg-white hover:border-brand-primary hover:shadow-xl transition-all cursor-pointer"
                  onClick={() => onResume(sale.id)}
                >
                  <div className="flex items-center gap-6">
                    <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center border border-slate-100 shadow-sm group-hover:bg-brand-primary/10 group-hover:border-brand-primary/20 transition-colors">
                      <Receipt className="w-6 h-6 text-slate-400 group-hover:text-brand-primary" />
                    </div>
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <span className="text-lg font-black text-brand-navy">{sale.saleRef || `#${sale.id}`}</span>
                        <span className="px-2 py-0.5 bg-brand-secondary text-[10px] font-black uppercase text-black rounded-lg">Held</span>
                      </div>
                      <div className="flex items-center gap-4 text-xs font-bold text-slate-400 uppercase tracking-widest">
                         <span className="flex items-center gap-1.5">
                           <Clock className="w-3 h-3" />
                           {new Date(sale.updatedAt || sale.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                         </span>
                         <span className="flex items-center gap-1.5">
                           <Receipt className="w-3 h-3" />
                           {sale.lines?.length || 0} Items
                         </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-6">
                    <div className="text-right mr-4">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Amount</p>
                      <p className="text-2xl font-black text-brand-navy tabular-nums">£{Number(sale.total).toFixed(2)}</p>
                    </div>
                    <button 
                      className="w-12 h-12 bg-brand-primary text-white rounded-xl flex items-center justify-center shadow-lg shadow-brand-primary/20 group-hover:scale-105 transition-transform"
                    >
                      <Play className="w-5 h-5 fill-current" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-20 flex flex-col items-center justify-center text-center gap-6">
              <div className="w-20 h-20 bg-slate-50 rounded-[32px] flex items-center justify-center border border-slate-100">
                <AlertCircle className="w-10 h-10 text-slate-200" />
              </div>
              <div className="max-w-xs">
                <p className="text-lg font-black text-brand-navy uppercase tracking-tight mb-2">No Held Bills</p>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest leading-loose">
                  Transactions you suspend during checkout will appear here for recall.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-8 py-6 bg-slate-50 border-t border-slate-100 flex items-center justify-center">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">
            S-C-S-TIX Terminal Security System
          </p>
        </div>
      </div>
    </div>
  );
}
