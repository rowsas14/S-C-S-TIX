import React, { useState, useEffect, useMemo } from 'react';
import { 
  X, 
  CreditCard, 
  Banknote, 
  QrCode, 
  Calculator, 
  CheckCircle2, 
  ChevronRight, 
  AlertCircle, 
  Plus, 
  Trash2,
  Undo2,
  Check
} from 'lucide-react';

export default function CheckoutModal({ isOpen, onClose, total, onComplete, loading, initialMethod }) {
  const [selectedMethod, setSelectedMethod] = useState('card'); // 'cash', 'card', 'qr'
  const [currentAmount, setCurrentAmount] = useState('');
  const [appliedPayments, setAppliedPayments] = useState([]);
  const [qrStep, setQrStep] = useState('scan'); // 'scan' | 'confirm'

  const totalPaid = useMemo(() => {
    return appliedPayments.reduce((sum, p) => sum + p.amount, 0);
  }, [appliedPayments]);

  const remainingBalance = Math.max(0, total - totalPaid);

  useEffect(() => {
    if (isOpen) {
      setAppliedPayments([]);
      setCurrentAmount(total.toFixed(2));
      setSelectedMethod(initialMethod || 'card');
      setQrStep('scan');
    }
  }, [isOpen, initialMethod, total]);

  // When switching methods, if the input is empty or full total, update it to remaining
  useEffect(() => {
    if (remainingBalance > 0 && (!currentAmount || parseFloat(currentAmount) === total)) {
        setCurrentAmount(remainingBalance.toFixed(2));
    }
  }, [selectedMethod, remainingBalance]);

  const handleNumberClick = (num) => {
    setCurrentAmount(prev => {
      if (num === '.' && prev.includes('.')) return prev;
      return prev + num;
    });
  };

  const handleClear = () => setCurrentAmount('');
  const handleBackspacing = () => setCurrentAmount(prev => prev.slice(0, -1));

  const addPayment = () => {
    const amt = parseFloat(currentAmount);
    if (!amt || amt <= 0) return;
    
    // Add to stack
    setAppliedPayments([...appliedPayments, { 
      id: Date.now(),
      method: selectedMethod, 
      amount: amt 
    }]);

    // Reset input for next potential split
    setCurrentAmount('');
  };

  const removePayment = (id) => {
    setAppliedPayments(appliedPayments.filter(p => p.id !== id));
  };

  const handleSubmit = () => {
    // If no payments applied but button clicked, and balance remains, try to auto-add
    let finalPayments = [...appliedPayments];
    if (finalPayments.length === 0 && remainingBalance > 0) {
        finalPayments.push({ method: selectedMethod, amount: total });
    }

    onComplete(finalPayments.map(p => ({ method: p.method, amount: p.amount })));
  };

  const isComplete = totalPaid >= (total - 0.01);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 font-sans">
      <div className="bg-white w-full max-w-5xl rounded-[32px] shadow-2xl overflow-hidden flex flex-col md:flex-row h-[90vh] animate-in zoom-in-95 duration-300 border border-slate-200">
        
        {/* ═══ LEFT: Payment Selection & Keypad (60%) ═══ */}
        <div className="flex-1 flex flex-col border-r border-slate-200 bg-white">
          
          {/* Header */}
          <div className="p-10 border-b border-slate-100 bg-slate-50/50">
             <div className="flex items-center justify-between mb-2">
                <h2 className="text-3xl font-black text-brand-navy tracking-tight">Payment Portal</h2>
                <div className={`px-5 py-2 rounded-xl text-[11px] font-black uppercase tracking-widest flex items-center gap-2 border-2
                  ${isComplete ? 'bg-brand-success/10 border-brand-success text-brand-success' : 'bg-brand-warning/10 border-brand-warning/30 text-brand-warning'}`}>
                   {isComplete ? <CheckCircle2 className="w-4 h-4" /> : <div className="w-2.5 h-2.5 rounded-full bg-brand-warning animate-pulse" />}
                   {isComplete ? 'Balanced' : 'Balance Due'}
                </div>
             </div>
             <p className="text-slate-500 font-bold text-sm uppercase tracking-wider">Select a payment method and enter amount</p>
          </div>

          <div className="flex-1 p-10 space-y-10 overflow-y-auto no-scrollbar">
            {/* Method Selectors - Larger Targets */}
            <div className="grid grid-cols-3 gap-5">
              <MethodButton 
                active={selectedMethod === 'card'} 
                onClick={() => setSelectedMethod('card')}
                icon={CreditCard}
                label="Card Payment"
                color="primary"
              />
              <MethodButton 
                active={selectedMethod === 'cash'} 
                onClick={() => setSelectedMethod('cash')}
                icon={Banknote}
                label="Cash Tender"
                color="success"
              />
              <MethodButton 
                active={selectedMethod === 'qr'} 
                onClick={() => setSelectedMethod('qr')}
                icon={QrCode}
                label="Digital Scan"
                color="secondary"
              />
            </div>

            {/* Input & Keypad Section */}
            <div className="space-y-8">
               <div className="flex flex-col gap-3">
                  <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-2">Paying Now</label>
                  <div className="bg-slate-50 border-2 border-slate-200 rounded-[28px] p-8 text-6xl font-black text-brand-navy flex items-center justify-between group focus-within:border-brand-primary transition-all shadow-inner">
                     <span className="text-slate-300">£</span>
                     <div className="flex items-center gap-2 tabular-nums">
                        <span>{currentAmount || '0.00'}</span>
                        <div className="w-1.5 h-12 bg-brand-primary/40 animate-pulse rounded-full" />
                     </div>
                  </div>
               </div>

               <div className="grid grid-cols-4 gap-4">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, '0', '.', '00'].map(val => (
                    <KeypadButton key={val} value={val} onClick={handleNumberClick} />
                  ))}
                  <button onClick={handleBackspacing} className="h-20 bg-slate-50 border-2 border-slate-100 rounded-2xl flex items-center justify-center text-slate-500 hover:bg-slate-100 active:scale-95 transition-all">
                    <Undo2 className="w-7 h-7" />
                  </button>
                  <button onClick={handleClear} className="h-20 bg-white border-2 border-slate-100 rounded-2xl flex items-center justify-center text-brand-error hover:bg-brand-error/5 active:scale-95 transition-all text-xs font-black uppercase tracking-widest">
                    Clear
                  </button>
                  <button 
                    onClick={addPayment}
                    disabled={!currentAmount || parseFloat(currentAmount) <= 0}
                    className="col-span-2 h-20 bg-brand-primary text-white rounded-2xl font-black uppercase tracking-widest text-sm shadow-xl shadow-brand-primary/20 hover:brightness-110 active:scale-95 transition-all disabled:opacity-20 flex items-center justify-center gap-3"
                  >
                    <Plus className="w-5 h-5" /> Confirm Part
                  </button>
               </div>
            </div>
          </div>
        </div>

        {/* ═══ RIGHT: Balance & Applied (40%) ═══ */}
        <div className="w-full md:w-[40%] bg-slate-50 flex flex-col h-full border-l border-slate-200">
          
          {/* Summary Panel - Maximum Prominence */}
          <div className="p-10 space-y-8">
            <div className="bg-white border-4 border-brand-primary rounded-[32px] p-10 shadow-xl relative overflow-hidden">
               <div className="relative z-10 flex flex-col items-center text-center">
                 <span className="text-slate-400 font-black text-xs uppercase tracking-[0.3em] mb-2">Total Remaining</span>
                 <div className="text-7xl font-black tracking-tighter tabular-nums text-brand-navy">£{remainingBalance.toFixed(2)}</div>
                 <div className="w-full h-px bg-slate-100 my-6" />
                 <div className="flex justify-between w-full items-center">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Original Total</span>
                    <span className="text-xl font-black text-brand-navy tabular-nums">£{total.toFixed(2)}</span>
                 </div>
               </div>
            </div>

            {/* Applied Payments Stack */}
            <div className="space-y-4">
              <div className="flex items-center justify-between px-2">
                <span className="text-xs font-black text-slate-500 uppercase tracking-widest">Payment Breakdown</span>
                <span className="text-[11px] font-black text-brand-primary uppercase tracking-widest bg-brand-primary/10 px-3 py-1 rounded-lg">Collected: £{totalPaid.toFixed(2)}</span>
              </div>
              
              <div className="space-y-3 max-h-[30vh] overflow-y-auto no-scrollbar pr-2">
                {appliedPayments.length === 0 ? (
                  <div className="py-16 border-2 border-dashed border-slate-200 rounded-[32px] flex flex-col items-center justify-center text-slate-300 gap-3 bg-white/50">
                    <Banknote className="w-10 h-10 opacity-30" />
                    <span className="text-xs font-bold uppercase tracking-widest">No entries yet</span>
                  </div>
                ) : (
                  appliedPayments.map((p) => (
                    <div key={p.id} className="bg-white p-5 rounded-2xl border border-slate-200 flex items-center justify-between shadow-sm animate-in slide-in-from-right-4 transition-all hover:shadow-md">
                       <div className="flex items-center gap-4">
                          <div className={`w-12 h-12 rounded-xl flex items-center justify-center border-2
                            ${p.method === 'cash' ? 'bg-brand-success/10 border-brand-success/30 text-brand-success' : 'bg-brand-primary/10 border-brand-primary/30 text-brand-primary'}`}>
                             {p.method === 'cash' ? <Banknote className="w-6 h-6" /> : <CreditCard className="w-6 h-6" />}
                          </div>
                          <div>
                            <div className="text-sm font-black text-brand-navy uppercase">{p.method}</div>
                            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Success</div>
                          </div>
                       </div>
                       <div className="flex items-center gap-4">
                          <span className="text-lg font-black text-brand-navy tabular-nums">£{p.amount.toFixed(2)}</span>
                          <button onClick={() => removePayment(p.id)} className="p-2.5 bg-slate-50 text-slate-300 hover:text-brand-error hover:bg-brand-error/5 rounded-lg transition-all">
                            <Trash2 className="w-5 h-5" />
                          </button>
                       </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="mt-auto p-10 bg-white border-t border-slate-200 space-y-6">
             <div className="flex items-center justify-between px-2">
                <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Transaction Guard</span>
                <span className={`text-xs font-black uppercase tracking-widest tabular-nums ${isComplete ? 'text-brand-success' : 'text-brand-error'}`}>
                  {isComplete ? 'Ready to finalize' : `Awaiting £${remainingBalance.toFixed(2)}`}
                </span>
             </div>
             
             <div className="flex gap-5">
               <button 
                 onClick={onClose}
                 className="px-8 py-6 bg-slate-50 text-slate-500 border border-slate-200 rounded-[24px] font-black text-xs uppercase tracking-[0.2em] hover:bg-slate-100 transition-all active:scale-95"
               >
                 Cancel
               </button>
               <button 
                disabled={loading || !isComplete}
                onClick={handleSubmit}
                className="flex-1 py-6 bg-brand-success text-black rounded-[24px] font-black text-sm uppercase tracking-[0.2em] shadow-2xl shadow-brand-success/30 hover:brightness-110 active:scale-95 transition-all disabled:opacity-20 disabled:grayscale flex items-center justify-center gap-4 border border-brand-success"
               >
                  {loading ? (
                    <div className="w-6 h-6 border-3 border-black/20 border-t-black rounded-full animate-spin" />
                  ) : (
                    <>
                      <CheckCircle2 className="w-6 h-6" />
                      Complete Sale
                    </>
                  )}
               </button>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const MethodButton = ({ active, onClick, icon: Icon, label, color }) => {
  const getStyle = () => {
    if (color === 'primary') {
      return active 
        ? 'bg-brand-primary border-brand-primary text-white shadow-xl shadow-brand-primary/30 scale-[1.02]' 
        : 'bg-white border-slate-200 text-slate-400 hover:border-brand-primary/50 hover:text-brand-primary';
    }
    if (color === 'success') {
      return active 
        ? 'bg-brand-success border-brand-success text-black shadow-xl shadow-brand-success/30 scale-[1.02]' 
        : 'bg-white border-slate-200 text-slate-400 hover:border-brand-success/50 hover:text-brand-success';
    }
    return active 
      ? 'bg-brand-secondary border-brand-secondary text-black shadow-xl shadow-brand-secondary/30 scale-[1.02]' 
      : 'bg-white border-slate-200 text-slate-400 hover:border-brand-secondary/50 hover:text-brand-secondary';
  };

  return (
    <button 
      onClick={onClick}
      className={`flex flex-col items-center justify-center p-6 rounded-[28px] border-2 transition-all gap-3
        ${getStyle()}`}
    >
      <Icon className="w-7 h-7" />
      <span className="font-extrabold uppercase tracking-widest text-[10px]">{label}</span>
    </button>
  );
};

const KeypadButton = ({ value, onClick }) => (
  <button 
    onClick={() => onClick(value.toString())}
    className="h-20 bg-white border-2 border-slate-100 rounded-2xl font-black text-2xl text-brand-navy shadow-sm hover:border-brand-primary/30 hover:bg-slate-50 active:scale-90 transition-all tabular-nums"
  >
    {value}
  </button>
);

const Loader2 = ({ className }) => (
  <div className={`w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin ${className}`} />
);

