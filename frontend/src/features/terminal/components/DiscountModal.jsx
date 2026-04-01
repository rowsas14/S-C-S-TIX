import React, { useState, useEffect } from 'react';
import { 
  X, 
  Tag, 
  Percent, 
  ShoppingBag, 
  ChevronLeft, 
  CheckCircle2, 
  Lock, 
  AlertTriangle,
  ArrowRight,
  Hash,
  Loader2,
  Search,
  Barcode
} from 'lucide-react';
import { usePOS } from '../context/POSContext';
import { useToast } from '../../../shared/context/ToastContext';

/**
 * DiscountModal - High Fidelity Multi-Step Professional POS Discount Flow
 */
export default function DiscountModal({ isOpen, onClose }) {
  const { activeSale, applyPromoCode, applyManualDiscount, createPromoRequest } = usePOS();
  const toast = useToast();

  // --- States ---
  const [step, setStep] = useState('select'); // select | promo | item | basket | approval
  const [loading, setLoading] = useState(false);
  
  // Selection / Form States
  const [discountType, setDiscountType] = useState('percentage'); // fixed | percentage
  const [discountValue, setDiscountValue] = useState('');
  const [reason, setReason] = useState('');
  const [notes, setNotes] = useState('');
  const [promoCode, setPromoCode] = useState('');
  const [selectedLineId, setSelectedLineId] = useState(null);
  const [itemSearch, setItemSearch] = useState('');
  const [managerPin, setManagerPin] = useState('');

  // --- Reset on Open ---
  useEffect(() => {
    if (isOpen) {
      setStep('select');
      setDiscountValue('');
      setReason('');
      setNotes('');
      setPromoCode('');
      setSelectedLineId(null);
      setManagerPin('');
    }
  }, [isOpen]);

  // --- Handlers ---
  const handleApplyPromo = async () => {
    if (!promoCode) return;
    setLoading(true);
    const result = await applyPromoCode(promoCode);
    setLoading(false);
    if (result.success) onClose();
  };

  const handleApplyManual = async (target) => {
    // Basic validation
    if (!reason || !discountValue) {
        toast.error("Reason and value are required");
        return;
    }

    // Determine if approval is needed (e.g. if cashier or if amount > threshold)
    // For this prototype, we'll show the approval screen for manual discounts
    setStep('approval');
  };

  const handleApprovelConfirm = async () => {
    // A standard POS supervisor bypass
    if (managerPin !== '1234') { // Mock PIN for retail demonstration
        toast.error("Invalid Manager PIN");
        setManagerPin('');
        return;
    }

    setLoading(true);
    const payload = {
        discountType,
        amount: parseFloat(discountValue),
        reason: reason === 'Other' ? notes : reason
    };

    let success = false;
    // In a real system, the line item logic would be distinct
    // For now, we apply to the basket to demonstrate recalculation
    const result = await applyManualDiscount(payload);
    success = result.success;

    setLoading(false);
    if (success) onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-2 bg-[#111827]/45 backdrop-blur-[2px] animate-in fade-in duration-300 shadow-2xl">
      <div className="bg-white w-[600px] max-h-[96vh] rounded-[8px] border border-[#D1D5DB] shadow-[0_25px_60px_-12px_rgba(0,0,0,0.35)] overflow-hidden flex flex-col animate-in zoom-in-95 duration-200">
        
        {/* Header - Industrial POS Navigation */}
        {step !== 'select' && (
          <div className="px-6 py-4 border-b border-[#E5E7EB] bg-slate-50/50 flex items-center justify-between">
            <button onClick={() => setStep('select')} className="flex items-center gap-2 text-[#6B7280] font-bold text-sm uppercase tracking-wider hover:text-[#111827] transition-colors leading-none">
              <ChevronLeft className="w-4 h-4" /> Back
            </button>
            <h2 className="text-[14px] font-black text-[#111827] uppercase tracking-[0.2em]">{step} Discount</h2>
            <button onClick={onClose} className="p-1 hover:bg-white border border-transparent hover:border-slate-200 rounded-lg transition-all"><X className="w-5 h-5 text-slate-400" /></button>
          </div>
        )}

        <div className="flex-1 p-6 overflow-y-auto no-scrollbar">
          
          {/* STEP 1: SELECT TYPE */}
          {step === 'select' && (
            <div className="flex flex-col h-full animate-in fade-in duration-300">
              <div className="flex items-center justify-between mb-8">
                 <h2 className="text-[28px] font-black text-[#111827] tracking-tight">Apply Discount</h2>
                 <button onClick={onClose} className="p-2 hover:bg-slate-50 rounded-full transition-all group">
                   <X className="w-6 h-6 text-slate-300 group-hover:text-[#111827]" />
                 </button>
              </div>

              <div className="grid grid-cols-1 gap-4 flex-1">
                <OptionButton 
                  icon={Hash} 
                  label="Promo Code" 
                  subtext="Campaign SAVE10, WELCOME20" 
                  onClick={() => setStep('promo')} 
                />
                <OptionButton 
                  icon={Tag} 
                  label="Item Discount" 
                  subtext="Specific product adjustment" 
                  onClick={() => setStep('item')} 
                />
                <OptionButton 
                  icon={ShoppingBag} 
                  label="Basket Discount" 
                  subtext="Whole transaction adjustment" 
                  onClick={() => setStep('basket')} 
                />
              </div>

              <button onClick={onClose} className="mt-8 h-[52px] bg-slate-50 border border-[#D1D5DB] rounded-[8px] font-bold text-[#111827] active:scale-[0.98] transition-all">Cancel</button>
            </div>
          )}

          {/* STEP 2A: PROMO CODE */}
          {step === 'promo' && (
            <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
              <div className="bg-slate-50 p-6 rounded-lg border border-dashed border-slate-300 flex flex-col items-center">
                <label className="text-[12px] font-black text-[#6B7280] mb-4 uppercase tracking-[0.2em]">Enter Campaign Code</label>
                <input 
                  type="text"
                  value={promoCode}
                  autoFocus
                  onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                  placeholder="SAVE10"
                  className="w-full h-[64px] bg-white border-2 border-[#D1D5DB] rounded-[8px] px-6 text-[32px] font-black text-[#111827] focus:border-[#2563EB] outline-none transition-all placeholder:text-slate-150 text-center tracking-widest tabular-nums"
                />
              </div>
              <button 
                onClick={handleApplyPromo}
                disabled={!promoCode || loading}
                className="w-full h-[64px] bg-[#2563EB] text-white rounded-[8px] font-black text-[20px] shadow-lg shadow-[#2563EB]/20 hover:brightness-110 transition-all flex items-center justify-center gap-3 disabled:opacity-20 active:scale-[0.98]"
              >
                {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <>Apply Code <ArrowRight className="w-6 h-6" /></>}
              </button>
            </div>
          )}

          {/* STEP 2B: ITEM DISCOUNT */}
          {step === 'item' && (
            <div className="space-y-6 flex flex-col h-full animate-in slide-in-from-right-4 duration-300">
              {!selectedLineId ? (
                <>
                  <div className="flex items-center justify-between gap-4 mb-2">
                    <h3 className="text-[12px] font-black text-[#6B7280] uppercase tracking-[0.2em]">Select Item From Basket</h3>
                    {activeSale?.lines?.length > 5 && (
                      <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded uppercase">{activeSale.lines.length} Items</span>
                    )}
                  </div>
                  
                  {/* Compact Search/Scan Filter */}
                  <div className="relative mb-3 group">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-[#2563EB] transition-colors" />
                    <input 
                      type="text"
                      placeholder="Search or scan item to filter..."
                      value={itemSearch}
                      onChange={(e) => setItemSearch(e.target.value)}
                      className="w-full h-[44px] bg-slate-50 border border-slate-200 rounded-[6px] pl-10 pr-10 text-[14px] font-semibold text-[#111827] placeholder:text-slate-400 focus:bg-white focus:border-[#2563EB] focus:ring-4 focus:ring-[#2563EB]/5 transition-all outline-none"
                    />
                    <Barcode className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 pointer-events-none" />
                  </div>

                  <div className="flex-1 border border-[#E5E7EB] rounded-[8px] overflow-hidden bg-slate-50/50 shadow-inner">
                    <div className="max-h-[240px] overflow-y-auto no-scrollbar">
                        {activeSale?.lines?.filter(line => 
                          !itemSearch || 
                          line.product?.name?.toLowerCase().includes(itemSearch.toLowerCase()) ||
                          line.product?.sku?.toLowerCase().includes(itemSearch.toLowerCase())
                        ).map((line) => (
                            <div 
                                key={line.id} 
                                onClick={() => setSelectedLineId(line.id)}
                                className="flex items-center justify-between p-5 border-b border-[#E5E7EB] hover:bg-white cursor-pointer transition-colors group"
                            >
                                <div className="flex items-center gap-4">
                                    <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${selectedLineId === line.id ? 'border-[#2563EB] bg-[#2563EB] shadow-md shadow-[#2563EB]/20' : 'border-[#D1D5DB] bg-white'}`}>
                                        {selectedLineId === line.id && <CheckCircle2 className="w-4 h-4 text-white" />}
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="font-bold text-[#111827] text-lg leading-none mb-1">{line.product?.name}</span>
                                        <span className="text-[11px] font-bold text-slate-400 tracking-wider">SKU: {line.product?.sku || 'N/A'}</span>
                                    </div>
                                </div>
                                <span className="font-black text-xl text-[#111827] tabular-nums group-hover:text-[#2563EB] transition-colors">£{Number(line.lineTotal).toFixed(2)}</span>
                            </div>
                        ))}
                    </div>
                  </div>
                  <button 
                    disabled={!selectedLineId}
                    onClick={() => {}} // Internal state transition handled by condition
                    className="h-[64px] bg-[#2563EB] text-white rounded-[8px] font-black text-[20px] disabled:opacity-20 transition-all flex items-center justify-center gap-3 active:scale-[0.98]"
                  >
                    Set Item Discount <ArrowRight className="w-6 h-6" />
                  </button>
                </>
              ) : (
                <DiscountForm 
                  title={`Discount: ${activeSale?.lines?.find(l => l.id === selectedLineId)?.product?.name}`}
                  discountType={discountType}
                  setDiscountType={setDiscountType}
                  discountValue={discountValue}
                  setDiscountValue={setDiscountValue}
                  reason={reason}
                  setReason={setReason}
                  notes={notes}
                  setNotes={setNotes}
                  onApply={() => handleApplyManual('item')}
                  onBack={() => { setSelectedLineId(null); setReason(''); setDiscountValue(''); }}
                />
              )}
            </div>
          )}

          {/* STEP 2C: BASKET DISCOUNT */}
          {step === 'basket' && (
            <DiscountForm 
                title="Basket Adjustment"
                discountType={discountType}
                setDiscountType={setDiscountType}
                discountValue={discountValue}
                setDiscountValue={setDiscountValue}
                reason={reason}
                setReason={setReason}
                notes={notes}
                setNotes={setNotes}
                onApply={() => handleApplyManual('basket')}
            />
          )}

          {/* STEP 3: APPROVAL REQUIRED */}
          {step === 'approval' && (
            <div className="flex flex-col h-full animate-in fade-in zoom-in-95 duration-400">
               <div className="bg-[#FFFBEB] border border-[#FEF3C7] p-3 rounded-[8px] mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-[#FEF3C7] rounded-full flex items-center justify-center"><Lock className="w-4 h-4 text-[#92400E]" /></div>
                    <div>
                        <h3 className="text-[18px] font-black text-[#92400E] uppercase tracking-wider leading-none mb-1">Approval Required</h3>
                        <p className="text-[12px] font-bold text-[#A78B00]">Manual override needs supervisor authorization</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[24px] font-black text-[#111827] tabular-nums">{discountType === 'percentage' ? `${discountValue}%` : `£${discountValue}`}</div>
                    <div className="text-[10px] font-bold text-[#6B7280] uppercase tracking-widest leading-none">Reduction Amount</div>
                  </div>
               </div>

               <div className="flex-1 grid grid-cols-[1fr,240px] gap-4">
                  <div className="flex flex-col">
                     <div className="bg-slate-50 p-3 rounded-[8px] border border-slate-100 space-y-3 flex-1">
                        <div>
                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">Target</span>
                            <div className="flex justify-between items-center bg-white p-2 rounded-lg border border-slate-100 shadow-sm">
                                <span className="font-bold text-[#111827] text-[13px]">{selectedLineId ? 'Line Item' : 'Basket'}</span>
                                <span className="px-1.5 py-0.5 bg-slate-100 rounded text-[9px] font-black text-[#6B7280] uppercase border border-slate-200">Pending</span>
                            </div>
                        </div>
                        <div>
                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">Reason</span>
                            <div className="font-bold text-[#111827] text-sm bg-white p-2 rounded-lg border border-slate-100 shadow-sm">{reason}</div>
                        </div>
                     </div>

                     <div className="mt-2 space-y-1.5">
                        <div className="flex justify-center gap-2.5">
                           {[1,2,3,4].map(i => (
                             <div key={i} className={`w-3.5 h-3.5 rounded-full border-[3px] transition-all duration-300 ${managerPin.length >= i ? 'bg-[#111827] border-[#111827] scale-110 shadow-lg' : 'border-slate-200'}`} />
                           ))}
                        </div>
                        <span className="text-[10px] font-black text-[#6B7280] uppercase tracking-widest text-center block">Manager PIN</span>
                     </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                     {[1,2,3,4,5,6,7,8,9, 'C', 0, 'OK'].map(num => (
                        <button 
                            key={num} 
                            onClick={() => {
                                if (num === 'C') setManagerPin('');
                                else if (num === 'OK') handleApprovelConfirm();
                                else if (managerPin.length < 4) setManagerPin(p => p + num);
                            }}
                            className={`h-[52px] border-2 rounded-[6px] text-[18px] font-black transition-all active:scale-[0.92] hover:shadow-sm
                                ${num === 'OK' ? 'bg-[#2563EB] text-white border-[#2563EB] shadow-lg shadow-[#2563EB]/20 hover:bg-[#1D4ED8]' : 'bg-white text-[#111827] border-[#E5E7EB] hover:border-[#D1D5DB]'}`}
                        >
                            {num}
                        </button>
                     ))}
                  </div>
               </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Option Button - Step 1 Selection
 */
const OptionButton = ({ icon: Icon, label, subtext, onClick }) => (
  <button 
    onClick={onClick}
    className="h-[96px] flex items-center gap-6 px-7 bg-white border border-[#D1D5DB] rounded-[10px] group hover:border-[#2563EB] hover:bg-[#F8FAFC] transition-all active:scale-[0.98] text-left shadow-sm"
  >
    <div className="w-14 h-14 bg-slate-50 rounded-xl flex items-center justify-center border border-slate-100 group-hover:bg-white group-hover:border-[#2563EB]/20 transition-all shadow-inner">
      <Icon className="w-7 h-7 text-[#6B7280] group-hover:text-[#2563EB]" />
    </div>
    <div className="flex-1">
      <div className="text-[22px] font-black text-[#111827] leading-tight mb-0.5 tracking-tight">{label}</div>
      <div className="text-[13px] font-bold text-[#6B7280] opacity-70 italic">{subtext}</div>
    </div>
    <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-[#2563EB] transition-all">
        <ArrowRight className="w-5 h-5 text-slate-300 group-hover:text-white transition-all group-hover:translate-x-0.5" />
    </div>
  </button>
);

/**
 * Shared Discount Form
 */
const DiscountForm = ({ title, discountType, setDiscountType, discountValue, setDiscountValue, reason, setReason, notes, setNotes, onApply, onBack }) => (
  <div className="animate-in slide-in-from-right-4 duration-400 flex flex-col h-full">
    <div className="flex-1 space-y-6">
      <h3 className="text-[14px] font-black text-[#111827] uppercase tracking-widest border-b border-slate-100 pb-4">{title}</h3>
      
      <div className="grid grid-cols-2 gap-6">
        <div>
            <label className="text-[12px] font-black text-[#6B7280] mb-2 block uppercase tracking-widest">Reduction Logic</label>
            <div className="flex bg-slate-100 p-1.5 rounded-[10px] h-[56px] border border-slate-200">
                <button 
                    onClick={() => setDiscountType('percentage')}
                    className={`flex-1 rounded-[6px] font-black text-[13px] transition-all flex items-center justify-center gap-2 ${discountType === 'percentage' ? 'bg-white text-[#2563EB] shadow-md border border-slate-100' : 'text-slate-400'}`}
                >
                    <Percent className="w-4 h-4" /> Percentage
                </button>
                <button 
                    onClick={() => setDiscountType('fixed')}
                    className={`flex-1 rounded-[6px] font-black text-[13px] transition-all flex items-center justify-center gap-2 ${discountType === 'fixed' ? 'bg-white text-[#2563EB] shadow-md border border-slate-100' : 'text-slate-400'}`}
                >
                    <Tag className="w-4 h-4" /> Fixed Amount
                </button>
            </div>
        </div>
        <div>
            <label className="text-[12px] font-black text-[#6B7280] mb-2 block uppercase tracking-widest">Entry Value</label>
            <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[24px] font-black text-slate-300 group-focus-within:text-[#2563EB] transition-colors">{discountType === 'percentage' ? '%' : '£'}</div>
                <input 
                    type="number" 
                    value={discountValue}
                    onChange={(e) => setDiscountValue(e.target.value)}
                    className="w-full h-[56px] border-2 border-[#E5E7EB] rounded-[10px] pl-10 pr-4 text-[24px] font-black text-[#111827] focus:border-[#2563EB] outline-none shadow-sm transition-all"
                    placeholder="0.00"
                />
            </div>
        </div>
      </div>

      <div className="space-y-4 pt-2">
        <div>
            <label className="text-[12px] font-black text-[#6B7280] mb-2 block uppercase tracking-widest">Justification Reason</label>
            <select 
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full h-[56px] bg-white border-2 border-[#E5E7EB] rounded-[10px] px-5 font-bold text-[#111827] shadow-sm appearance-none outline-none focus:border-[#2563EB] transition-all"
            >
                <option value="">Select Official Reason...</option>
                <option>Damaged Item</option>
                <option>Customer Service</option>
                <option>Price Match</option>
                <option>Promotion</option>
                <option>Manager Approved</option>
                <option>Staff Courtesy</option>
                <option>Other</option>
            </select>
        </div>

        {reason === 'Other' && (
            <div className="animate-in slide-in-from-top-4 duration-300">
                <label className="text-[12px] font-black text-[#6B7280] mb-2 block uppercase tracking-widest">Audit Notes</label>
                <textarea 
                    value={notes} 
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full border-2 border-[#E5E7EB] rounded-[10px] p-5 text-[#111827] font-bold focus:border-[#2563EB] outline-none resize-none shadow-sm"
                    rows={3}
                    placeholder="Provide specific details for the audit trail..."
                />
            </div>
        )}
      </div>
    </div>

    <div className="flex gap-4 pt-4 border-t border-slate-50">
      {onBack && (
        <button onClick={onBack} className="flex-1 h-[64px] bg-white border-2 border-[#E5E7EB] rounded-[10px] font-black text-[#6B7280] hover:bg-slate-50 transition-all active:scale-[0.98]">Back</button>
      )}
      <button 
        onClick={onApply}
        disabled={!reason || !discountValue}
        className="flex-[2] h-[64px] bg-[#2563EB] text-white rounded-[10px] font-black text-[20px] shadow-lg shadow-[#2563EB]/25 hover:brightness-110 transition-all disabled:opacity-30 active:scale-[0.98] flex items-center justify-center gap-3"
      >
        Request Approval <ArrowRight className="w-5 h-5" />
      </button>
    </div>
  </div>
);
