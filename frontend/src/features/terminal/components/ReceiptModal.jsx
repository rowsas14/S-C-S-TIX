import React, { useEffect } from 'react';
import { CheckCircle2, ShoppingBag, Printer, ChevronRight, Share2, Receipt } from 'lucide-react';

export default function ReceiptModal({ isOpen, onClose, saleData }) {
  useEffect(() => {
    if (isOpen && saleData) {
      // Auto trigger print when modal opens
      setTimeout(() => {
        window.print();
      }, 500);
    }
  }, [isOpen, saleData]);

  if (!isOpen || !saleData) return null;

  const { saleRef, total, subtotal, tax, discount, lines, payments, createdAt } = saleData;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-brand-navy/80 backdrop-blur-md p-4 font-sans">
      <div className="bg-white w-full max-w-lg rounded-[50px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
        
        {/* Success Header */}
        <div className="p-10 text-center flex flex-col items-center border-b-2 border-slate-50 border-dashed relative">
          <div className="w-24 h-24 bg-emerald-500 rounded-full flex items-center justify-center shadow-lg shadow-emerald-500/30 mb-6 animate-in bounce-in duration-500">
            <CheckCircle2 className="w-12 h-12 text-white" strokeWidth={3} />
          </div>
          <h2 className="text-3xl font-black text-brand-navy tracking-tight">Payment Successful</h2>
          <p className="text-slate-400 font-bold text-sm uppercase tracking-widest mt-2 px-12 leading-relaxed">Transaction completed and receipt generated</p>
          
          <div className="mt-8 bg-slate-50 border border-slate-100 px-6 py-3 rounded-2xl inline-flex items-center gap-3">
             <Receipt className="w-4 h-4 text-brand-blue" />
             <span className="text-xs font-black uppercase tracking-widest text-brand-navy">Ref: {saleRef}</span>
          </div>
        </div>

        {/* Receipt Body */}
        <div className="p-10 space-y-8 max-h-[50vh] overflow-y-auto no-scrollbar">
          
          <div className="space-y-4">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-300">Purchased Items</label>
            <div className="space-y-4">
               {lines.map((line, idx) => (
                 <div key={idx} className="flex justify-between items-start group">
                    <div className="flex gap-4">
                        <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center font-black text-xs text-slate-400 group-hover:bg-brand-blue/10 group-hover:text-brand-blue transition-colors">
                            {line.qty}x
                        </div>
                        <div>
                            <div className="text-sm font-extrabold text-brand-navy">{line.product?.name || 'Product'}</div>
                            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                                {line.variant?.variantName || line.product?.sku}
                            </div>
                        </div>
                    </div>
                    <div className="text-sm font-black text-brand-navy">£{Number(line.lineTotal).toFixed(2)}</div>
                 </div>
               ))}
            </div>
          </div>

          <div className="h-[2px] bg-slate-50 border-t border-dashed border-slate-200" />

          <div className="space-y-3">
            <div className="flex justify-between items-center px-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Sub-Total</span>
              <span className="text-sm font-extrabold text-brand-navy">£{Number(subtotal).toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center px-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Tax (12%)</span>
              <span className="text-sm font-extrabold text-brand-navy">£{Number(tax).toFixed(2)}</span>
            </div>
            {Number(discount) > 0 && (
              <div className="flex justify-between items-center px-2">
                <span className="text-xs font-bold text-red-400 uppercase tracking-widest">Discount applied</span>
                <span className="text-sm font-extrabold text-red-500">-£{Number(discount).toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between items-center py-4 px-6 bg-slate-50 rounded-3xl">
              <span className="text-sm font-black text-brand-navy uppercase tracking-widest">Total Paid</span>
              <span className="text-2xl font-black text-brand-navy">£{Number(total).toFixed(2)}</span>
            </div>
          </div>

          <div className="flex items-center justify-between text-[10px] font-bold text-slate-300 px-2">
             <span>{new Date(createdAt).toLocaleString()}</span>
             <span className="uppercase tracking-[0.2em]">{payments?.[0]?.paymentMethod || 'CASH'} PAYMENT</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="p-10 pt-4 flex flex-col gap-4">
          <button 
            onClick={onClose}
            className="w-full bg-brand-navy text-white h-20 rounded-[30px] font-black text-xl flex items-center justify-center gap-3 shadow-xl shadow-brand-navy/30 hover:bg-slate-800 transition-all active:scale-[0.98]"
          >
             <ShoppingBag className="w-6 h-6" />
             <span>NEW TRANSACTION</span>
          </button>
          
          <div className="grid grid-cols-2 gap-4">
            <button 
              onClick={handlePrint}
              className="h-16 rounded-[24px] bg-white border-2 border-slate-100 text-slate-500 font-extrabold text-sm flex items-center justify-center gap-2 hover:bg-slate-50 hover:border-slate-200 transition-all"
            >
               <Printer className="w-5 h-5" />
               <span>PRINT</span>
            </button>
            <button className="h-16 rounded-[24px] bg-white border-2 border-slate-100 text-slate-500 font-extrabold text-sm flex items-center justify-center gap-2 hover:bg-slate-50 hover:border-slate-200 transition-all">
               <Share2 className="w-5 h-5" />
               <span>E-RECEIPT</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
