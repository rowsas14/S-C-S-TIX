import React from 'react';
import { Tag, CreditCard, Banknote, QrCode, Split, ChevronRight } from 'lucide-react';

const PaymentMethodButton = ({ icon, label, isActive, activeColor = "bg-brand-blue", onClick }) => (
  <button 
    onClick={onClick}
    className={`flex flex-row items-center justify-center px-4 py-4 rounded-[24px] border transition-all gap-3 group
      ${isActive 
        ? `${activeColor} text-white shadow-lg shadow-brand-blue/20 border-transparent` 
        : 'bg-white border-slate-100 text-slate-400 hover:border-brand-blue/30 hover:bg-slate-50 shadow-sm'}`}>
    <div className={`flex-shrink-0 transition-transform group-hover:scale-110 ${isActive ? 'text-white' : ''}`}>
      {icon}
    </div>
    <span className={`text-[11px] font-black uppercase tracking-widest truncate ${isActive ? 'text-white/90' : 'text-slate-500'}`}>
      {label}
    </span>
  </button>
);

export const CartSummary = ({ subtotal, tax, discount, total, onCheckout }) => {
  return (
    <div className="flex flex-col gap-4">
      {/* Totals Section */}
      <div className="space-y-2 px-2">
        <div className="flex justify-between items-center">
          <span className="text-sm font-bold text-slate-400">Sub-Total</span>
          <span className="text-sm font-extrabold text-brand-navy">£{subtotal.toFixed(2)}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-sm font-bold text-slate-400">Tax (12%)</span>
          <span className="text-sm font-extrabold text-brand-navy">£{tax.toFixed(2)}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-sm font-bold text-slate-400">Discount</span>
          <span className="text-sm font-extrabold text-red-500">-£{discount.toFixed(2)}</span>
        </div>
        
        <div className="h-[1px] bg-slate-100 my-1" />
        
        <div className="flex justify-between items-center pt-1">
          <span className="text-base font-bold text-brand-navy">Total Payment</span>
          <span className="text-2xl font-black text-brand-navy">£{total.toFixed(2)}</span>
        </div>
      </div>
      
      <div className="space-y-4 mt-2">
        <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest pl-2">Select Payment Method</label>
        <div className="grid grid-cols-2 gap-3">
          <PaymentMethodButton 
            icon={<CreditCard className="w-5 h-5" />} 
            label="Card" 
            isActive={false} 
            activeColor="bg-brand-navy"
            onClick={() => onCheckout('card')}
          />
          <PaymentMethodButton 
            icon={<Banknote className="w-5 h-5 text-emerald-500" />} 
            label="Cash" 
            onClick={() => onCheckout('cash')}
          />
          <PaymentMethodButton 
            icon={<QrCode className="w-5 h-5 text-brand-blue" />} 
            label="QR" 
            onClick={() => alert('QR Payment coming soon')}
          />
          <PaymentMethodButton 
            icon={<Split className="w-5 h-5 text-brand-orange" />} 
            label="Split" 
            onClick={() => alert('Split Payment coming soon')}
          />
        </div>
      </div>
    </div>
  );
};
