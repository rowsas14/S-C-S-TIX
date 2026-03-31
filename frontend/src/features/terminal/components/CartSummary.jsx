import React from 'react';
import { Tag, CreditCard, Banknote, QrCode, Split, ChevronRight } from 'lucide-react';

export const CartSummary = ({ 
  subtotal, 
  tax, 
  discount, 
  total, 
  onCheckout,
  onHold,
  onRecall,
  onDiscount,
  onClear,
  suspendedCount = 0,
  canHold = false
}) => {
  return (
    <div className="flex flex-col gap-[12px] px-[16px] pb-[16px]">
      {/* 1. Quick Action Row - Industrial High Density */}
      <div className="grid grid-cols-4 gap-[8px] h-[48px] mt-[4px]">
        {/* Hold Button - Warning-Neutral */}
        <button 
          onClick={onHold}
          disabled={!canHold}
          className={`h-full flex items-center justify-center rounded-[6px] border text-[15px] font-semibold transition-all active:scale-95
            ${canHold 
              ? 'bg-[#FEF3C7] border-[#FCD34D] text-[#92400E] hover:bg-[#FDE68A]' 
              : 'bg-slate-50 border-slate-200 text-slate-300 cursor-not-allowed'}`}
        >
          Hold
        </button>

        {/* Recall Button - Blue-tint if important, Neutral otherwise */}
        <button 
          onClick={onRecall}
          className={`relative h-full flex items-center justify-center rounded-[6px] border text-[15px] font-semibold transition-all active:scale-95
            ${suspendedCount > 0 
              ? 'bg-[#EFF6FF] border-[#BFDBFE] text-[#2563EB] hover:bg-[#DBEAFE]' 
              : 'bg-[#FFFFFF] border-[#D1D5DB] text-[#111827] hover:bg-slate-50'}`}
        >
          Recall
          {suspendedCount > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#2563EB] text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white shadow-sm">
              {suspendedCount}
            </span>
          )}
        </button>

        {/* Discount Button - Neutral */}
        <button 
          onClick={onDiscount}
          className="h-full flex items-center justify-center rounded-[6px] bg-[#FFFFFF] border border-[#D1D5DB] text-[#111827] text-[15px] font-semibold hover:bg-slate-50 transition-all active:scale-95"
        >
          Discount
        </button>

        {/* Clear Button - Danger */}
        <button 
          onClick={onClear}
          className="h-full flex items-center justify-center rounded-[6px] bg-[#FEF2F2] border border-[#FCA5A5] text-[#DC2626] text-[15px] font-semibold hover:bg-[#fee2e2] transition-all active:scale-95"
        >
          Clear
        </button>
      </div>

      {/* 2. Totals Card - High Density Industrial Layout */}
      <div className="bg-white rounded-[8px] border border-[#E5E7EB] p-4">
        <div className="space-y-0">
          <div className="flex justify-between items-center h-[32px] text-[#6B7280]">
            <span className="text-[15px] font-semibold">Sub-Total</span>
            <span className="text-[16px] font-semibold tabular-nums">£{subtotal.toFixed(2)}</span>
          </div>
          
          <div className="flex justify-between items-center h-[32px] text-[#6B7280]">
            <span className="text-[15px] font-semibold">Tax (12%)</span>
            <span className="text-[16px] font-semibold tabular-nums">£{tax.toFixed(2)}</span>
          </div>
          
          <div className="flex justify-between items-center h-[32px] text-[#DC2626]">
            <span className="text-[15px] font-bold">Total Discount</span>
            <span className="text-[16px] font-bold tabular-nums">-£{discount.toFixed(2)}</span>
          </div>

          <div className="h-px bg-[#E5E7EB] w-full my-2" />
          
          <div className="pt-2 flex flex-col items-end">
            <span className="text-[14px] font-bold text-[#6B7280] uppercase tracking-wider mb-1">Amount to Pay</span>
            <span className="text-[32px] font-extrabold text-[#111827] tabular-nums leading-none">£{total.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* 2. Main Pay Button - The Singular Goal */}
      <div className="mt-4">
        <button 
          onClick={() => onCheckout('split')}
          className="w-full h-[56px] bg-[#2563EB] text-white rounded-[8px] font-bold text-[20px] shadow-lg shadow-[#2563EB]/20 hover:bg-[#1D4ED8] transition-all active:scale-[0.98] flex items-center justify-center"
        >
          Pay £{total.toFixed(2)}
        </button>
      </div>
    </div>
  );
};
