import React from 'react';
import { Tag, CreditCard, Banknote, QrCode, Split, ChevronRight } from 'lucide-react';

export const CartSummary = ({ subtotal, tax, discount, total, onCheckout }) => {
  return (
    <div className="flex flex-col gap-3 px-4 pb-4">
      {/* Promo Section - Simple & Functional */}
      <div className="bg-slate-50 p-4 rounded-[20px] border border-slate-200 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center border border-slate-200">
            <Tag className="w-4 h-4 text-brand-primary" />
          </div>
          <span className="text-[15px] font-bold text-brand-navy">Voucher / Promo Code</span>
        </div>
        <button className="px-4 py-2 bg-white border border-slate-200 text-brand-navy rounded-xl font-bold text-xs uppercase tracking-wider hover:bg-slate-100 transition-all active:scale-95">
          Applied
        </button>
      </div>

      {/* Totals Section - High Visibility Research-Backed */}
      <div className="bg-white rounded-[24px] shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-5 space-y-2">
          <div className="flex justify-between items-center text-slate-500">
            <span className="text-[13px] font-bold uppercase tracking-tight">Sub-Total</span>
            <span className="text-sm font-bold tabular-nums">£{subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between items-center text-slate-500 border-b border-slate-100 pb-2">
            <span className="text-[13px] font-bold uppercase tracking-tight">Tax (12%)</span>
            <span className="text-sm font-bold tabular-nums">£{tax.toFixed(2)}</span>
          </div>
          <div className="flex justify-between items-center text-brand-error pt-1">
            <span className="text-[11px] font-black uppercase tracking-widest">Total Discount</span>
            <span className="text-sm font-black tabular-nums">-£{discount.toFixed(2)}</span>
          </div>
          <div className="h-px bg-slate-100 w-full my-1.5" />
          <div className="flex justify-between items-center pt-1.5">
            <span className="text-[12px] font-black uppercase tracking-[0.15em] text-slate-400">Amount to Pay</span>
            <span className="text-2xl font-black text-brand-navy tabular-nums">£{total.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Action Button - High Contrast UK Localized */}
      <div className="mt-2">
        <button 
          onClick={() => onCheckout('split')}
          className="w-full flex items-center justify-center gap-4 h-20 bg-brand-primary/10 text-brand-primary border-2 border-brand-primary/20 rounded-[28px] font-black text-lg uppercase tracking-[0.2em] shadow-sm hover:bg-brand-primary hover:text-white hover:border-brand-primary transition-all active:scale-95"
        >
          Proceed to Pay
          <ChevronRight className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};
