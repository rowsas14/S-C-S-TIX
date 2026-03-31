import React from 'react';
import { Trash2, Plus, Minus, ShoppingCart } from 'lucide-react';

export const CartItem = ({ item, onUpdateQty, onRemove }) => {
  const { id, name, price, qty, variant, image } = item;
  
  return (
    <div className="bg-white px-4 py-2 rounded-[12px] shadow-sm border border-slate-100 flex items-center gap-4 mx-4 mb-1.5 group transition-all hover:bg-slate-50/50">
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
      
      {/* 2. Name (Flexible) - Smaller Text */}
      <div className="flex-1 min-w-0 pr-2">
        <h4 className="font-bold text-brand-navy text-[14px] leading-tight truncate tracking-tight">{name}</h4>
        {variant?.size && (
          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-0.5">Size: {variant.size}</p>
        )}
      </div>

      {/* 3. Quantity Controls (Fixed) - More Compact */}
      <div className="flex items-center gap-2 bg-slate-50 p-1 rounded-lg border border-slate-100">
        <button 
          onClick={() => onUpdateQty(id, qty - 1)}
          className="w-8 h-8 bg-white text-slate-500 rounded-md flex items-center justify-center border border-slate-200 hover:bg-slate-50 active:scale-90 transition-all disabled:opacity-30"
          disabled={qty <= 1}
        >
          <Minus className="w-3.5 h-3.5" />
        </button>
        <span className="w-5 text-center text-[14px] font-black text-brand-navy tabular-nums">{qty}</span>
        <button 
          onClick={() => onUpdateQty(id, qty + 1)}
          className="w-8 h-8 bg-brand-primary text-white rounded-md flex items-center justify-center shadow-lg shadow-brand-primary/10 active:scale-90 transition-all hover:brightness-110"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* 4. Price (Fixed Width) - Adjusted Scale */}
      <div className="w-20 text-right">
        <span className="font-black text-brand-navy text-[15px] tabular-nums">£{(price * qty).toFixed(2)}</span>
      </div>

      {/* 5. Remove (Fixed) - Always Visible */}
      <button 
        onClick={() => onRemove(item.cartId || id)}
        className="w-8 h-8 text-brand-error/60 hover:text-brand-error hover:bg-brand-error/10 rounded-lg flex items-center justify-center transition-all active:scale-90"
        title="Remove"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
};
