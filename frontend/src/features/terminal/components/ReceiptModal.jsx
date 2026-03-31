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
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 font-sans">
      <div className="bg-white w-full max-w-lg rounded-[40px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 border border-slate-200">
        
        {/* Success Header - Research-Backed High Contrast */}
        <div className="p-10 text-center flex flex-col items-center border-b-2 border-slate-100 border-dashed relative bg-slate-50/50">
          <div className="w-24 h-24 bg-brand-success rounded-full flex items-center justify-center shadow-2xl shadow-brand-success/20 mb-6 animate-in bounce-in duration-500 border-4 border-white">
            <CheckCircle2 className="w-12 h-12 text-black" strokeWidth={3} />
          </div>
          <h2 className="text-4xl font-black text-brand-navy tracking-tight">Sale Complete</h2>
          <p className="text-slate-400 font-bold text-sm uppercase tracking-[0.2em] mt-3 px-12 leading-relaxed">Transaction Finalized Successfully</p>
          
          <div className="mt-8 bg-brand-primary/10 border border-brand-primary/20 px-8 py-3 rounded-2xl inline-flex items-center gap-3">
             <Receipt className="w-5 h-5 text-brand-primary" />
             <span className="text-xs font-black uppercase tracking-[0.3em] text-brand-primary">Ref: {saleRef}</span>
          </div>
        </div>

        {/* Receipt Body */}
        <div className="p-10 space-y-10 max-h-[45vh] overflow-y-auto no-scrollbar">
          
          <div className="space-y-6">
            <label className="text-[11px] font-black uppercase tracking-[0.3em] text-slate-400 opacity-60">Inventory Line Items</label>
            <div className="space-y-6">
               {lines.map((line, idx) => (
                 <div key={idx} className="flex justify-between items-start group">
                    <div className="flex gap-5">
                        <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center font-black text-sm text-brand-navy group-hover:bg-brand-primary group-hover:text-white transition-all">
                            {line.qty}
                        </div>
                        <div>
                            <div className="text-lg font-black text-brand-navy leading-tight">{line.product?.name || 'Product'}</div>
                            <div className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mt-1">
                                {line.variant?.variantName || line.product?.sku || 'SKU-0000'}
                            </div>
                        </div>
                    </div>
                    <div className="text-lg font-black text-brand-navy tabular-nums">£{Number(line.lineTotal).toFixed(2)}</div>
                 </div>
               ))}
            </div>
          </div>

          <div className="h-px bg-slate-100 border-t-2 border-dashed border-slate-200" />

          <div className="space-y-4">
            <div className="flex justify-between items-center px-2">
              <span className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Net Subtotal</span>
              <span className="text-base font-black text-brand-navy">£{Number(subtotal).toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center px-2">
              <span className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Tax Collected</span>
              <span className="text-base font-black text-brand-navy">£{Number(tax).toFixed(2)}</span>
            </div>
            {Number(discount) > 0 && (
              <div className="flex justify-between items-center px-2">
                <span className="text-xs font-black text-brand-error uppercase tracking-[0.2em]">Promotion Applied</span>
                <span className="text-base font-black text-brand-error">-£{Number(discount).toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between items-center py-6 px-10 bg-slate-50 border border-slate-100 rounded-[32px] mt-4">
              <span className="text-sm font-black text-brand-navy uppercase tracking-[0.3em]">Total Value</span>
              <div className="text-right">
                 <span className="text-3xl font-black text-brand-navy tabular-nums">£{Number(total).toFixed(2)}</span>
                 <div className="text-[10px] font-black text-brand-primary uppercase tracking-widest mt-1">Paid via {payments?.[0]?.paymentMethod || 'CASH'}</div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-center text-[10px] font-black text-slate-300 px-2 uppercase tracking-[0.3em]">
             <span>{new Date(createdAt).toLocaleString()} • Audit Node: Terminal-01</span>
          </div>
        </div>

        {/* Action Center */}
        <div className="p-10 pt-4 flex flex-col gap-5">
          <button 
            onClick={onClose}
            className="w-full bg-brand-primary text-white h-24 rounded-[32px] font-black text-2xl flex items-center justify-center gap-4 shadow-2xl shadow-brand-primary/20 hover:brightness-110 transition-all active:scale-[0.98]"
          >
             <ShoppingBag className="w-7 h-7" />
             <span>NEW TRANSACTION</span>
          </button>
          
          <div className="grid grid-cols-2 gap-5">
            <button 
              onClick={handlePrint}
              className="h-16 rounded-[24px] bg-white border-2 border-slate-200 text-brand-navy font-black text-sm flex items-center justify-center gap-3 hover:bg-slate-50 transition-all"
            >
               <Printer className="w-5 h-5" />
               <span>PRINT COPY</span>
            </button>
            <button className="h-16 rounded-[24px] bg-white border-2 border-slate-200 text-brand-navy font-black text-sm flex items-center justify-center gap-3 hover:bg-slate-50 transition-all">
               <Share2 className="w-5 h-5" />
               <span>E-RECEIPT</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
