import React from 'react';
import { Trash2, Plus, Minus, ShoppingCart } from 'lucide-react';

export const CartItem = ({ item, onUpdateQty, onRemove }) => {
  const { id, name, price, qty, variant, image } = item;
  
  return (
    <div className="bg-white px-[14px] py-[12px] rounded-[6px] border border-[#E5E7EB] flex items-center gap-[8px] mb-[8px] group transition-all hover:bg-slate-50/50 h-[68px]">
      {/* 1. Image (Fixed) - Scaled Down */}
      <div className="w-10 h-10 bg-white rounded-lg flex-shrink-0 flex items-center justify-center p-1.5 border border-slate-50 shadow-sm">
        {image ? (
          <img src={image} alt={name} className="max-w-full max-h-full object-contain" />
        ) : (
          <div className="w-full h-full bg-slate-50 rounded-md flex items-center justify-center">
             <ShoppingCart className="w-4 h-4 text-slate-300" />
          </div>
        )}
      </div>
      
      {/* 2. Name (Flexible) - Inline Gap Adjustment */}
      <div className="flex-1 min-w-0 pr-[8px]">
        <h4 className="font-semibold text-[#111827] text-[16px] leading-tight truncate tracking-tight">{name}</h4>
        {variant?.size && (
          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-0.5">Size: {variant.size}</p>
        )}
      </div>

      {/* 3. Quantity Control - Industrial Style Overhaul */}
      <div className="flex items-center gap-1 h-[40px] px-1 rounded-[6px] border border-slate-200 w-[112px] flex-shrink-0">
        <button 
          onClick={() => onUpdateQty(id, qty - 1)}
          className="w-[32px] h-[32px] bg-[#F3F4F6] text-[#6B7280] rounded-[6px] flex items-center justify-center hover:bg-slate-200 active:scale-95 transition-all disabled:opacity-30"
          disabled={qty <= 1}
        >
          <Minus className="w-4 h-4" />
        </button>
        <span className="w-[32px] text-center text-[16px] font-bold text-[#111827] tabular-nums leading-none">{qty}</span>
        <button 
          onClick={() => onUpdateQty(id, qty + 1)}
          className="w-[32px] h-[32px] bg-[#2563EB] text-white rounded-[6px] flex items-center justify-center shadow-md shadow-[#2563EB]/10 active:scale-95 transition-all hover:brightness-110"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* 4. Price (Fixed Width) - High Contrast Scaling */}
      <div className="w-[80px] text-right">
        <span className="font-bold text-[#111827] text-[16px] tabular-nums">£{(price * qty).toFixed(2)}</span>
      </div>

      {/* 5. Remove Action - Generous Tap Target */}
      <button 
        onClick={() => onRemove(item.cartId || id)}
        className="w-[40px] h-[40px] bg-[#FEF2F2] text-[#DC2626] rounded-[6px] flex items-center justify-center hover:bg-red-100 transition-all active:scale-90"
        title="Remove"
      >
        <Trash2 className="w-[18px] h-[18px]" />
      </button>
    </div>
  );
};
