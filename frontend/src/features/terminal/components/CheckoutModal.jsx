import React, { useState, useEffect, useMemo } from 'react';
import { 
  X, 
  CreditCard, 
  Banknote, 
  QrCode, 
  Split as SplitIcon, 
  CheckCircle2, 
  ChevronLeft,
  CircleDot,
  Loader2,
  Printer,
  Mail,
  Ban,
  ArrowRight,
  Trash2,
  Clock,
  Hash
} from 'lucide-react';
import { useToast } from '../../../shared/context/ToastContext';

/**
 * CheckoutModal - High Density Industrial POS Design
 * Supports Single-Method, Multi-Method (Split) flows, and Receipt Success.
 */
export default function CheckoutModal({ isOpen, onClose, total, onComplete, loading }) {
  const toast = useToast();

  // --- States ---
  const [step, setStep] = useState('select'); // 'select' | 'cash' | 'card' | 'split' | 'success'
  const [selectedMethod, setSelectedMethod] = useState(null);
  const [cashReceived, setCashReceived] = useState('');
  
  // Split States
  const [appliedPayments, setAppliedPayments] = useState([]);
  const [splitAmount, setSplitAmount] = useState('');
  const [isProcessingCard, setIsProcessingCard] = useState(false);

  // Success Data
  const [completeData, setCompleteData] = useState(null);
  const [lockedTotal, setLockedTotal] = useState(0);

  // --- Reset on Open ---
  useEffect(() => {
    if (isOpen) {
      setStep('select');
      setSelectedMethod(null);
      setCashReceived('');
      setAppliedPayments([]);
      setSplitAmount((total || 0).toFixed(2));
      setLockedTotal(total || 0);
      setIsProcessingCard(false);
      setCompleteData(null);
    }
  }, [isOpen]); // Only reset when the modal actually opens, NOT when total changes during sale completion

  // --- Derived Calculations ---
  const paidSoFar = useMemo(() => {
    return appliedPayments.reduce((sum, p) => sum + p.amount, 0);
  }, [appliedPayments]);

  const remaining = useMemo(() => {
    return Math.max(0, lockedTotal - paidSoFar);
  }, [lockedTotal, paidSoFar]);

  const change = useMemo(() => {
    const received = parseFloat(cashReceived) || 0;
    return Math.max(0, received - lockedTotal);
  }, [cashReceived, lockedTotal]);

  // Update split input when remaining changes
  useEffect(() => {
    if (step === 'split') {
        setSplitAmount(remaining.toFixed(2));
    }
  }, [remaining, step]);

  // --- Handlers ---
  const handleSelectMethod = (method) => {
    setSelectedMethod(method);
    if (method === 'cash') setStep('cash');
    else if (method === 'card') setStep('card');
    else if (method === 'split') setStep('split');
    else if (method === 'voucher') toast.info("Voucher terminal coming soon");
  };

  const handleBack = () => {
    setStep('select');
    setCashReceived('');
    setAppliedPayments([]);
  };

  const handleCashConfirm = async () => {
    const receivedAmt = parseFloat(cashReceived) || 0;
    if (receivedAmt < lockedTotal) return;
    const res = await onComplete([{ method: 'cash', amount: lockedTotal }]);
    if (res?.success) {
      setCompleteData(res.data);
      setStep('success');
    }
  };

  const addSplitPayment = async (method) => {
    const amt = parseFloat(splitAmount) || 0;
    if (amt <= 0) return;
    if (amt > (remaining + 0.01)) {
        toast.error("Amount exceeds remaining balance");
        return;
    }

    if (method === 'card') {
      setIsProcessingCard(true);
      await new Promise(r => setTimeout(r, 1500)); // Simulate terminal
      setIsProcessingCard(false);
    }

    setAppliedPayments([...appliedPayments, { 
      id: Date.now(), 
      method, 
      amount: amt 
    }]);
  };

  const removeSplitPayment = (id) => {
    setAppliedPayments(appliedPayments.filter(p => p.id !== id));
  };

  const handleCompleteSplit = async () => {
    if (remaining > 0.01) return;
    const paymentPayload = appliedPayments.map(p => ({ method: p.method, amount: p.amount }));
    const res = await onComplete(paymentPayload);
    if (res?.success) {
        setCompleteData(res.data);
        setSelectedMethod('split');
        setStep('success');
    }
  };

  // Simulation for single card payment
  useEffect(() => {
    if (step === 'card' && !loading) {
        const timer = setTimeout(async () => {
          const res = await onComplete([{ method: 'card', amount: lockedTotal }]);
         if (res?.success) {
           setCompleteData(res.data);
           setStep('success');
         }
       }, 2000);
       return () => clearTimeout(timer);
    }
  }, [step, lockedTotal, loading, onComplete]); // Using lockedTotal to prevent race conditions during completion

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-[#111827]/45 backdrop-blur-[2px] animate-in fade-in duration-300">
      <div className="bg-white w-[780px] min-h-[560px] rounded-[8px] border border-[#E5E7EB] shadow-[0_20px_50px_-12px_rgba(0,0,0,0.15)] overflow-hidden flex flex-col animate-in zoom-in-95 duration-200">
        
        {step === 'select' && (
          <SelectStep total={total} onSelect={handleSelectMethod} onClose={onClose} />
        )}
        
        {step === 'cash' && (
          <CashStep 
            total={lockedTotal}
            cashReceived={cashReceived}
            setCashReceived={setCashReceived}
            change={change}
            onBack={handleBack}
            onConfirm={handleCashConfirm}
            loading={loading}
          />
        )}

        {step === 'card' && (
          <CardStep total={lockedTotal} onBack={handleBack} onCancel={onClose} />
        )}

        {step === 'split' && (
          <SplitStep 
            total={lockedTotal}
            paidSoFar={paidSoFar}
            remaining={remaining}
            splitAmount={splitAmount}
            setSplitAmount={setSplitAmount}
            appliedPayments={appliedPayments}
            onAdd={addSplitPayment}
            onRemove={removeSplitPayment}
            onBack={handleBack}
            onComplete={handleCompleteSplit}
            isProcessing={isProcessingCard}
            loading={loading}
          />
        )}

        {step === 'success' && (
          <SuccessStep 
            total={lockedTotal} 
            method={selectedMethod} 
            saleData={completeData}
            onNewSale={onClose} 
          />
        )}
      </div>
    </div>
  );
}

// ─── STEP 1: Method Selection ────────────────────────────────────────────────

const SelectStep = ({ total, onSelect, onClose }) => (
  <div className="flex-1 flex flex-col p-8">
    <h2 className="text-[28px] font-bold text-[#111827] mb-8">Select Payment Method</h2>
    
    <div className="bg-slate-50 rounded-[8px] py-10 flex flex-col items-center justify-center mb-10 border border-slate-100">
      <span className="text-[16px] font-semibold text-[#6B7280] mb-2 uppercase tracking-widest">Amount Due</span>
      <span className="text-[48px] font-extrabold text-[#111827] tabular-nums">£{(total || 0).toFixed(2)}</span>
    </div>

    <div className="grid grid-cols-2 gap-4 flex-1">
      <PaymentButton icon={Banknote} label="Cash" subtext="Receive cash" onClick={() => onSelect('cash')} />
      <PaymentButton icon={CreditCard} label="Card" subtext="Terminal / Contactless" onClick={() => onSelect('card')} />
      <PaymentButton icon={QrCode} label="Voucher" subtext="Coupon / Code" onClick={() => onSelect('voucher')} />
      <PaymentButton icon={SplitIcon} label="Split" subtext="Multiple methods" onClick={() => onSelect('split')} />
    </div>

    <div className="flex gap-4 mt-10">
      <button onClick={onClose} className="flex-1 h-[52px] bg-white border border-[#D1D5DB] rounded-[8px] font-semibold text-[#111827]">Back to Basket</button>
      <button onClick={onClose} className="flex-1 h-[52px] bg-[#FEF2F2] border border-[#FCA5A5] rounded-[8px] font-semibold text-[#DC2626]">Cancel</button>
    </div>
  </div>
);

// ─── STEP 2: Split Payment Workspace ─────────────────────────────────────────

const SplitStep = ({ total, paidSoFar, remaining, splitAmount, setSplitAmount, appliedPayments, onAdd, onRemove, onBack, onComplete, isProcessing, loading }) => {
  const isExceeded = parseFloat(splitAmount) > (remaining + 0.01);
  const isFullPaid = remaining <= 0.01;

  return (
    <div className="flex-1 flex flex-col p-8 relative">
      {isProcessing && (
        <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center animate-in fade-in duration-200">
          <Loader2 className="w-12 h-12 text-[#2563EB] animate-spin mb-4" />
          <span className="text-xl font-bold text-[#111827]">Processing Card...</span>
        </div>
      )}

      <div className="flex items-center gap-4 mb-8">
        <button onClick={onBack} className="p-2 hover:bg-slate-100 rounded-full transition-all"><ChevronLeft className="w-6 h-6" /></button>
        <h2 className="text-[28px] font-bold text-[#111827]">Split Payment</h2>
      </div>

      <div className="grid grid-cols-2 gap-10 flex-1">
        {/* Left: Tracker & Input */}
        <div className="space-y-8">
          <div className="bg-slate-50/50 p-6 rounded-[8px] border border-slate-100 space-y-3">
             <div className="flex justify-between items-center text-[#6B7280] font-semibold">
               <span>Total Due</span>
               <span className="tabular-nums">£{total.toFixed(2)}</span>
             </div>
             <div className="flex justify-between items-center text-[#6B7280] font-semibold">
               <span>Paid So Far</span>
               <span className="tabular-nums text-[#16A34A]">£{paidSoFar.toFixed(2)}</span>
             </div>
             <div className="h-px bg-slate-200 w-full my-2" />
             <div className="flex justify-between items-center text-[#111827] font-extrabold text-xl">
               <span>Remaining</span>
               <span className="tabular-nums">£{remaining.toFixed(2)}</span>
             </div>
          </div>

          <div>
             <label className="text-[16px] font-semibold text-[#6B7280] mb-2 block uppercase tracking-wider">Amount for this split</label>
             <div className={`h-[56px] bg-white border rounded-[8px] px-4 flex items-center justify-between text-[24px] font-bold transition-all shadow-sm
               ${isExceeded ? 'border-[#DC2626] bg-red-50 text-[#DC2626]' : 'border-[#D1D5DB] text-[#111827] focus-within:border-[#2563EB]'}`}>
               <span>£</span>
               <input 
                type="number"
                value={splitAmount}
                onChange={(e) => setSplitAmount(e.target.value)}
                className="bg-transparent border-none text-right outline-none w-full tabular-nums"
                placeholder="0.00"
               />
             </div>
             {isExceeded && <p className="text-[#DC2626] text-sm mt-2 font-semibold">Amount exceeds remaining balance</p>}
          </div>

          <div className="grid grid-cols-3 gap-3">
             {['Cash', 'Card', 'Voucher'].map(m => (
               <button 
                key={m}
                onClick={() => onAdd(m.toLowerCase())}
                disabled={isFullPaid || isExceeded}
                className="h-[72px] bg-white border border-[#D1D5DB] rounded-[8px] text-[20px] font-bold text-[#111827] hover:border-[#2563EB] hover:text-[#2563EB] transition-all active:scale-95 disabled:opacity-20 flex items-center justify-center"
               >
                 {m}
               </button>
             ))}
          </div>
        </div>

        {/* Right: Applied Payments Ledger */}
        <div className="flex flex-col border border-slate-100 rounded-[8px] bg-slate-50/30 overflow-hidden">
           <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 font-bold text-[#6B7280] uppercase text-xs tracking-widest">
             Applied Payments
           </div>
           <div className="flex-1 overflow-y-auto p-4 space-y-3 no-scrollbar">
             {appliedPayments.length === 0 ? (
               <div className="h-full flex flex-col items-center justify-center text-slate-300 gap-3 opacity-50">
                 <Ban className="w-8 h-8" />
                 <span className="text-xs font-bold uppercase tracking-widest">None added</span>
               </div>
             ) : (
               appliedPayments.map(p => (
                 <div key={p.id} className="bg-white p-4 rounded-[6px] border border-slate-200 flex items-center justify-between shadow-sm animate-in slide-in-from-right-4">
                    <div className="flex items-center gap-3">
                       <span className="px-2 py-1 bg-slate-50 rounded text-[11px] font-bold uppercase text-[#6B7280] border border-slate-100">{p.method}</span>
                       <span className="text-lg font-bold text-[#111827] tabular-nums">£{p.amount.toFixed(2)}</span>
                    </div>
                    <button onClick={() => onRemove(p.id)} className="p-2 text-slate-300 hover:text-[#DC2626] hover:bg-red-50 rounded transition-all">
                       <Trash2 className="w-5 h-5" />
                    </button>
                 </div>
               ))
             )}
           </div>
        </div>
      </div>

      <div className="flex gap-4 mt-8">
        <button onClick={onBack} className="flex-1 h-[56px] bg-white border border-[#D1D5DB] rounded-[8px] font-semibold text-[#111827]">Back</button>
        <button 
          onClick={onComplete}
          disabled={!isFullPaid || loading}
          className="flex-[2] h-[56px] bg-[#2563EB] text-white rounded-[8px] font-extrabold text-[20px] shadow-lg shadow-[#2563EB]/20 hover:bg-[#1D4ED8] transition-all active:scale-[0.98] disabled:opacity-20 flex items-center justify-center gap-3"
        >
          {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <>Complete Sale <ArrowRight className="w-6 h-6" /></>}
        </button>
      </div>
    </div>
  );
};

// ─── STEP 3: Cash Payment Step ──────────────────────────────────────────────

const CashStep = ({ total, cashReceived, setCashReceived, change, onBack, onConfirm, loading }) => (
  <div className="flex-1 flex flex-col p-8">
      <div className="flex items-center gap-4 mb-8">
        <button onClick={onBack} className="p-2 hover:bg-slate-100 rounded-full transition-all"><ChevronLeft className="w-6 h-6" /></button>
        <h2 className="text-[28px] font-bold text-[#111827]">Cash Payment</h2>
      </div>

      <div className="grid grid-cols-2 gap-10 flex-1">
        <div className="space-y-6">
          <div>
            <label className="text-[16px] font-semibold text-[#6B7280] mb-2 block uppercase tracking-wider">Cash Received</label>
            <div className="h-[64px] bg-white border border-[#D1D5DB] rounded-[8px] px-6 flex items-center justify-between text-[32px] font-bold text-[#111827] shadow-inner tabular-nums">
              <span>£</span>
              <span>{cashReceived || '0.00'}</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
             {[{L:'Exact', V:total.toFixed(2)}, {L:'£10', V:'10'}, {L:'£20', V:'20'}, {L:'£50', V:'50'}, {L:'£100', V:'100'}].map(c => (
               <button key={c.L} onClick={() => setCashReceived(c.V)} className="h-[48px] border border-[#D1D5DB] rounded-[6px] text-sm font-bold hover:border-[#2563EB] hover:text-[#2563EB]">{c.L}</button>
             ))}
          </div>

          <div className="p-8 bg-slate-50 rounded-[8px] flex justify-between items-center border border-slate-100 mt-auto">
             <span className="text-[18px] font-bold text-[#6B7280]">Change Due</span>
             <span className={`text-[40px] font-black tabular-nums ${parseFloat(cashReceived) >= total ? 'text-[#16A34A]' : 'text-slate-300'}`}>£{change.toFixed(2)}</span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {[1,2,3,4,5,6,7,8,9,'.',0,'C'].map(v => (
            <button key={v} onClick={() => v === 'C' ? setCashReceived('') : setCashReceived(p => p + v)} className="h-[72px] bg-white border border-[#D1D5DB] rounded-[8px] text-2xl font-bold hover:bg-slate-50 active:scale-95">{v}</button>
          ))}
        </div>
      </div>

      <button onClick={onConfirm} disabled={parseFloat(cashReceived) < total || loading} className="w-full h-[64px] bg-[#2563EB] text-white rounded-[8px] text-xl font-bold mt-10 shadow-xl shadow-[#2563EB]/20 hover:brightness-110 disabled:opacity-20 flex items-center justify-center gap-3">
        {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <><CheckCircle2 className="w-6 h-6" /> Confirm Payment</>}
      </button>
  </div>
);

// ─── STEP 4: Card Payment Step ──────────────────────────────────────────────

const CardStep = ({ total, onBack, onCancel }) => (
  <div className="flex-1 flex flex-col items-center justify-center p-12 text-center animate-in fade-in zoom-in-95">
    <div className="w-24 h-24 bg-[#EFF6FF] rounded-full flex items-center justify-center mb-8"><Loader2 className="w-12 h-12 text-[#2563EB] animate-spin" /></div>
    <h2 className="text-[32px] font-extrabold text-[#111827] mb-2 tracking-tight">Waiting for Terminal</h2>
    <p className="text-[18px] text-[#6B7280] mb-10 max-w-sm">Please follow instructions on the card terminal to pay <span className="font-bold text-[#111827]">£{total.toFixed(2)}</span></p>
    <div className="flex gap-4 w-full max-w-sm">
       <button onClick={onBack} className="flex-1 h-[52px] bg-white border border-[#D1D5DB] rounded-[8px] font-semibold text-[#111827]">Back</button>
       <button onClick={onCancel} className="flex-1 h-[52px] bg-[#FEF2F2] border border-[#FCA5A5] rounded-[8px] font-semibold text-[#DC2626]">Cancel</button>
    </div>
  </div>
);

// ─── STEP 5: Success & Receipt Step ─────────────────────────────────────────

const SuccessStep = ({ total, method, saleData, onNewSale }) => {
  const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const orderId = saleData?.saleRef || `#${saleData?.id || '234'}`;

  // Auto-trigger print on success
  useEffect(() => {
    const timer = setTimeout(() => {
      window.print();
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="flex-1 flex flex-col p-[24px] items-center animate-in zoom-in-95 duration-500 overflow-y-auto no-scrollbar">
      {/* 1. Success header section */}
      <div className="flex flex-col items-center text-center mt-4">
        <div className="w-[80px] h-[80px] bg-[#F0FDF4] rounded-full flex items-center justify-center mb-4">
           <CheckCircle2 className="w-[40px] h-[40px] text-[#16A34A]" />
        </div>
        <h2 className="text-[30px] font-bold text-[#111827] leading-tight mb-1">Payment Successful</h2>
        <p className="text-[14px] font-medium text-[#6B7280]">Transaction completed successfully</p>
      </div>

      {/* 2. Transaction summary section */}
      <div className="w-full bg-white border border-[#E5E7EB] rounded-[8px] p-[24px] my-[20px] shadow-sm space-y-[12px]">
        <div className="flex justify-between items-center text-[16px] font-semibold">
          <span className="text-[#6B7280]">Paid</span>
          <span className="text-[#111827]">£{total.toFixed(2)}</span>
        </div>
        <div className="flex justify-between items-center text-[16px] font-semibold">
          <span className="text-[#6B7280]">Method</span>
          <span className="text-[#111827] capitalize">{method}</span>
        </div>
        <div className="flex justify-between items-center text-[16px] font-semibold">
          <span className="text-[#6B7280]">Order ID</span>
          <span className="text-[#111827] tabular-nums">{orderId}</span>
        </div>
        <div className="flex justify-between items-center text-[16px] font-semibold">
          <span className="text-[#6B7280]">Time</span>
          <span className="text-[#111827] tabular-nums">{time}</span>
        </div>
      </div>

      {/* 3. Receipt option section */}
      <div className="w-full flex-1 flex flex-col">
        <h3 className="text-[16px] font-bold text-[#111827] text-center mb-[20px] uppercase tracking-wider">Choose Receipt Option</h3>
        <div className="grid grid-cols-3 gap-[12px]">
          <ReceiptOption icon={Printer} label="Print Receipt" />
          <ReceiptOption icon={Mail} label="Email Receipt" />
          <ReceiptOption icon={Ban} label="No Receipt" />
        </div>
      </div>

      {/* 4. Final primary action */}
      <div className="w-full mt-[20px]">
        <button 
          onClick={onNewSale}
          className="w-full h-[56px] bg-[#2563EB] text-white rounded-[8px] font-bold text-[20px] shadow-lg shadow-[#2563EB]/10 hover:bg-[#1D4ED8] transition-all active:scale-[0.98]"
        >
          New Sale
        </button>
      </div>
    </div>
  );
};

// --- Subcomponents ---

const PaymentButton = ({ icon: Icon, label, subtext, onClick }) => (
  <button onClick={onClick} className="h-[88px] flex items-center gap-4 px-6 bg-white border border-[#D1D5DB] rounded-[8px] hover:bg-slate-50 hover:border-[#2563EB] transition-all active:scale-[0.98] group text-left shadow-sm">
    <div className="w-12 h-12 bg-slate-50 flex items-center justify-center rounded-lg group-hover:bg-[#EFF6FF] transition-all"><Icon className="w-7 h-7 text-[#6B7280] group-hover:text-[#2563EB]" /></div>
    <div><div className="text-[22px] font-bold text-[#111827] leading-none mb-1">{label}</div><div className="text-[14px] font-medium text-[#6B7280]">{subtext}</div></div>
  </button>
);

const ReceiptOption = ({ icon: Icon, label }) => (
  <button className="h-[64px] bg-white border border-[#D1D5DB] rounded-[8px] flex flex-col items-center justify-center gap-[4px] font-bold text-[#111827] hover:bg-[#EFF6FF] hover:border-[#2563EB] hover:text-[#2563EB] transition-all active:scale-[0.98]">
    <Icon className="w-5 h-5 opacity-60" />
    <span className="text-[18px] leading-none">{label}</span>
  </button>
);
