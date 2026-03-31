import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePOS } from '../context/POSContext';
import { useAuth } from '../../auth/context/AuthContext';
import CloseTillModal from '../components/CloseTillModal';
import { 
  ChevronLeft, 
  Plus, 
  Minus, 
  Monitor, 
  User, 
  History,
  AlertCircle,
  Loader2,
  Power,
  Zap,
  Wallet,
  ArrowUpRight,
  ArrowDownLeft,
  PlusCircle,
  X
} from 'lucide-react';

export default function TillManagementView() {
  const navigate = useNavigate();
  const { activeSession, recordCashMovement, loading } = usePOS();
  const { user } = useAuth();
  
  const [activeTab, setActiveTab] = useState('activity'); // 'overview' | 'activity'
  const [showMoveForm, setShowMoveForm] = useState(false);
  const [isCloseTillOpen, setIsCloseTillOpen] = useState(false);
  const [moveType, setMoveType] = useState('drop'); 
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  // Calculate summary stats
  const summary = useMemo(() => {
    if (!activeSession) return { totalCash: 0, totalSales: 0, totalLifts: 0, totalDeposits: 0 };
    
    const movements = activeSession.cashMovements || [];
    const salesTotal = Number(activeSession.salesTotal || 0);
    const opening = Number(activeSession.openingFloat || 0);
    
    const lifts = movements.filter(m => m.type === 'lift').reduce((sum, m) => sum + Number(m.amount), 0);
    const drops = movements.filter(m => m.type === 'drop').reduce((sum, m) => sum + Number(m.amount), 0);
    
    return {
      totalCash: opening + salesTotal + drops - lifts,
      totalSales: salesTotal,
      totalLifts: lifts,
      totalDeposits: drops
    };
  }, [activeSession]);

  if (!activeSession) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-bg-canvas p-8 text-center animate-in fade-in duration-500">
        <div className="w-20 h-20 bg-white shadow-premium rounded-[32px] flex items-center justify-center mb-8">
          <AlertCircle className="w-8 h-8 text-slate-300" />
        </div>
        <h2 className="text-2xl font-black text-brand-navy mb-3 tracking-tighter">No Active Session</h2>
        <p className="text-slate-400 text-sm mb-10 max-w-xs font-bold uppercase tracking-widest text-[10px]">Your shift has ended or no register is currently open.</p>
        <button 
          onClick={() => navigate('/pos')}
          className="px-10 py-4 bg-brand-navy text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:brightness-125 transition-all shadow-xl shadow-brand-navy/20"
        >
          Return to Terminal
        </button>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!amount || parseFloat(amount) <= 0) {
      setError("Enter a valid amount");
      return;
    }
    if (!reason || reason.trim().length < 2) {
      setError("Provide a mandatory reason");
      return;
    }

    const res = await recordCashMovement(moveType, parseFloat(amount), reason);
    if (res.success) {
      setAmount('');
      setReason('');
      setShowMoveForm(false);
    } else {
      setError(res.error || "Execution Failed");
    }
  };

  const movements = activeSession.cashMovements || [];

  return (
    <div className="h-screen flex flex-col bg-bg-canvas font-sans overflow-hidden">
      {/* ─── Professional Header ─── */}
      <div className="h-24 bg-white px-12 flex items-center justify-between border-b border-slate-200 shadow-sm sticky top-0 z-50">
        <div className="flex items-center gap-10 relative z-10">
          <button 
            onClick={() => navigate('/pos')}
            className="w-14 h-14 flex items-center justify-center bg-slate-50 text-brand-navy hover:bg-slate-100 rounded-2xl transition-all active:scale-95 border border-slate-200"
          >
            <ChevronLeft className="w-8 h-8" />
          </button>
          
          <nav className="flex items-center gap-12">
            <button 
              onClick={() => setActiveTab('activity')}
              className={`text-sm font-black pb-8 -mb-10 border-b-4 transition-all relative
                ${activeTab === 'activity' ? 'text-brand-primary border-brand-primary' : 'text-slate-400 border-transparent hover:text-brand-navy'}`}
            >
              Cash Activity
            </button>
             <button 
              onClick={() => setActiveTab('overview')}
              className={`text-sm font-black pb-8 -mb-10 border-b-4 transition-all relative
                ${activeTab === 'overview' ? 'text-brand-primary border-brand-primary' : 'text-slate-400 border-transparent hover:text-brand-navy'}`}
            >
              System Summary
            </button>
          </nav>
        </div>

        <div className="flex items-center gap-8 relative z-10">
           <div className="flex items-center gap-3 bg-brand-success/10 px-5 py-2.5 rounded-xl border border-brand-success/30">
              <span className="w-3 h-3 rounded-full bg-brand-success animate-pulse" />
              <span className="text-[11px] font-black text-brand-success uppercase tracking-[0.2em] leading-none">Live Terminal</span>
           </div>
           <div className="h-10 w-px bg-slate-200" />
           <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="text-[10px] font-black uppercase text-slate-400 leading-none mb-1">Authenticated</div>
                <div className="text-sm font-black text-brand-navy">{user?.name}</div>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-brand-secondary flex items-center justify-center shadow-lg shadow-brand-secondary/20 border border-brand-secondary/50">
                 <User className="w-6 h-6 text-black" />
              </div>
           </div>
        </div>
      </div>

      {/* ─── High-Visibility Main View ─── */}
      <div className="flex-1 overflow-hidden flex flex-col bg-bg-canvas">
        
        {activeTab === 'activity' ? (
          /* ════ FULL PAGE ACTIVITY TAB ════ */
          <div className="flex-1 overflow-y-auto no-scrollbar p-10 pb-40 animate-in fade-in duration-500">
            <div className="max-w-7xl mx-auto w-full bg-white border border-slate-200 rounded-[32px] overflow-hidden shadow-sm">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50">
                    <th className="px-10 py-6 text-xs font-black text-slate-500 uppercase tracking-widest">Time</th>
                    <th className="px-8 py-6 text-xs font-black text-slate-500 uppercase tracking-widest">Type</th>
                    <th className="px-8 py-6 text-xs font-black text-slate-500 uppercase tracking-widest text-center">User</th>
                    <th className="px-8 py-6 text-xs font-black text-slate-500 uppercase tracking-widest">Description</th>
                    <th className="px-10 py-6 text-xs font-black text-slate-500 uppercase tracking-widest text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {movements.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="py-64 text-center">
                         <div className="flex flex-col items-center gap-6 opacity-30">
                            <History className="w-20 h-20 text-slate-300" strokeWidth={1} />
                            <span className="font-bold uppercase tracking-[0.3em] text-sm text-slate-400">No transactions found</span>
                         </div>
                      </td>
                    </tr>
                  ) : (
                    movements.map((move) => (
                      <tr key={move.id} className="group hover:bg-slate-50 transition-colors">
                        <td className="px-10 py-8 text-base font-bold text-slate-600 tabular-nums">
                          {new Date(move.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                        </td>
                        <td className="px-8 py-8">
                           <div className="flex items-center gap-4">
                              <div className={`w-12 h-12 rounded-xl flex items-center justify-center border-2
                                ${move.type === 'lift' ? 'bg-brand-error/10 border-brand-error/30 text-brand-error' : move.type === 'drop' ? 'bg-brand-success/10 border-brand-success/30 text-brand-success' : 'bg-brand-primary/10 border-brand-primary/30 text-brand-primary'}`}>
                                 {move.type === 'lift' ? <Minus className="w-6 h-6" /> : move.type === 'drop' ? <Plus className="w-6 h-6" /> : <Monitor className="w-6 h-6" />}
                              </div>
                              <span className="text-[15px] font-black text-brand-navy uppercase tracking-tight">
                                {move.type === 'lift' ? 'Payout / Lift' : move.type === 'drop' ? 'Deposit / Drop' : 'Float Adjustment'}
                              </span>
                           </div>
                        </td>
                        <td className="px-8 py-8 text-center">
                           <span className="text-[12px] font-black text-brand-navy bg-slate-100 px-5 py-2.5 rounded-xl uppercase tracking-widest border border-slate-200">
                              {move.createdByUser?.name || activeSession.openedByUser?.name || 'Staff'}
                           </span>
                        </td>
                        <td className="px-8 py-8 text-base font-medium text-slate-500">
                           {move.reason || 'Manual log entry'}
                        </td>
                        <td className="px-10 py-8 text-right">
                           <span className={`text-2xl font-black tabular-nums ${move.type === 'lift' ? 'text-brand-error' : 'text-brand-success'}`}>
                             {move.type === 'lift' ? '-' : '+'}£{Number(move.amount).toFixed(2)}
                           </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          /* ════ FULL PAGE SUMMARY TAB ════ */
          <div className="flex-1 p-10 overflow-y-auto no-scrollbar animate-in scale-in-95 duration-500">
            <div className="max-w-5xl mx-auto space-y-12">
              {/* Summary Stats Grid */}
              <div className="grid grid-cols-3 gap-10">
                 <SummaryCard 
                   icon={Wallet} 
                   label="Floating Cash" 
                   value={`£${summary.totalCash.toFixed(2)}`}
                   color="success"
                 />
                 <SummaryCard 
                   icon={ArrowUpRight} 
                   label="Total Deposits" 
                   value={`£${summary.totalDeposits.toFixed(2)}`}
                   color="primary"
                 />
                 <SummaryCard 
                   icon={ArrowDownLeft} 
                   label="Total Withdrawals" 
                   value={`£${summary.totalLifts.toFixed(2)}`}
                   color="error"
                 />
              </div>

              {/* Status Board */}
              <div className="bg-white p-12 rounded-[32px] border border-slate-200 shadow-sm relative overflow-hidden">
                <div className="relative z-10 grid grid-cols-2 gap-20">
                  <div className="space-y-10">
                    <h4 className="text-[12px] font-black text-slate-400 uppercase tracking-[0.3em]">Operational Detail</h4>
                    <div className="space-y-8">
                       <StatusRow label="Shift Start" value={new Date(activeSession.openedAt).toLocaleString()} />
                       <StatusRow label="Assigned Terminal" value={activeSession.till?.name || 'Main Terminal'} />
                       <StatusRow label="Current Operator" value={activeSession.openedByUser?.name || 'Anonymous'} />
                    </div>
                  </div>
                  <div className="space-y-10">
                    <h4 className="text-[12px] font-black text-slate-400 uppercase tracking-[0.3em]">Balance Audit</h4>
                    <div className="space-y-8">
                       <StatusRow label="Net System Balance" value={`£${summary.totalCash.toFixed(2)}`} highlight />
                       <StatusRow label="Total Sales Value" value={`£${summary.totalSales.toFixed(2)}`} />
                       <StatusRow label="Total Adjustments" value={`£${(summary.totalDeposits - summary.totalLifts).toFixed(2)}`} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ─── Control Center Action Bar ─── */}
        <div className="fixed bottom-12 left-1/2 -translate-x-1/2 px-12 py-6 bg-white border border-slate-200 rounded-[32px] shadow-2xl flex items-center gap-12 z-50">
           <div className="flex flex-col">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Drawer Cash</span>
              <span className="text-3xl font-black text-brand-navy tabular-nums">£{summary.totalCash.toFixed(2)}</span>
           </div>
           <div className="h-12 w-px bg-slate-100" />
           <div className="flex items-center gap-6">
              <button 
                onClick={() => { setMoveType('drop'); setShowMoveForm(true); }}
                className="flex items-center gap-3 px-10 py-5 bg-brand-primary text-white rounded-[20px] font-black text-sm uppercase tracking-widest shadow-xl shadow-brand-primary/20 hover:brightness-110 active:scale-95 transition-all"
              >
                <PlusCircle className="w-5 h-5" />
                Record Cash
              </button>
              <button 
                onClick={() => setIsCloseTillOpen(true)}
                className="flex items-center gap-3 px-10 py-5 bg-brand-error text-black rounded-[20px] font-black text-sm uppercase tracking-widest shadow-xl shadow-brand-error/20 hover:brightness-110 active:scale-95 transition-all border border-brand-error"
              >
                <Power className="w-5 h-5" />
                Close Session
              </button>
           </div>
        </div>
      </div>

      {/* ─── Research-Backed Movement Modal ─── */}
      {showMoveForm && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300">
           <div className="bg-white rounded-[40px] shadow-2xl w-full max-w-2xl overflow-hidden animate-in zoom-in slide-in-from-bottom-10 duration-500 border border-slate-200">
              <div className="p-12 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                 <div>
                    <h2 className="text-3xl font-black text-brand-navy tracking-tight">Manual Adjustment</h2>
                    <p className="text-sm font-bold text-slate-500 uppercase tracking-widest mt-1">Audit trail will be logged</p>
                 </div>
                 <button onClick={() => setShowMoveForm(false)} className="w-14 h-14 bg-white border border-slate-200 text-slate-400 rounded-2xl hover:text-brand-error transition-all flex items-center justify-center">
                    <X className="w-8 h-8" />
                 </button>
              </div>

              <div className="p-12 space-y-10">
                 <div className="grid grid-cols-2 gap-6 p-2 bg-slate-100 rounded-[24px]">
                    <button 
                      type="button"
                      onClick={() => setMoveType('drop')}
                      className={`py-5 rounded-[20px] font-black text-xs uppercase tracking-widest transition-all
                        ${moveType === 'drop' ? 'bg-brand-success text-black shadow-lg' : 'text-slate-400 hover:text-brand-navy'}`}
                    >
                      Cash In (Drop)
                    </button>
                    <button 
                      type="button"
                      onClick={() => setMoveType('lift')}
                      className={`py-5 rounded-[20px] font-black text-xs uppercase tracking-widest transition-all
                        ${moveType === 'lift' ? 'bg-brand-error text-black shadow-lg' : 'text-slate-400 hover:text-brand-navy'}`}
                    >
                      Cash Out (Lift)
                    </button>
                 </div>

                 <form onSubmit={handleSubmit} className="space-y-10">
                    {error && (
                       <div className="p-5 bg-brand-error/10 border-2 border-brand-error/20 rounded-[20px] flex items-center gap-4 text-brand-error font-black text-sm uppercase tracking-tight">
                         <AlertCircle className="w-5 h-5" /> {error}
                       </div>
                    )}
                    <div className="space-y-4">
                       <label className="text-xs font-black uppercase text-slate-400 ml-4 tracking-[0.2em]">Transaction Amount</label>
                       <div className="relative">
                          <span className="absolute left-10 top-1/2 -translate-y-1/2 text-5xl font-black text-slate-200">£</span>
                          <input 
                            type="number"
                            step="0.01"
                            required
                            autoFocus
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            placeholder="0.00"
                            className="w-full bg-slate-50 border-3 border-transparent rounded-[32px] py-10 pl-20 pr-10 text-7xl font-black text-brand-navy focus:bg-white focus:border-brand-primary transition-all outline-none tabular-nums shadow-inner"
                          />
                       </div>
                    </div>
                    <div className="space-y-4">
                       <label className="text-xs font-black uppercase text-slate-400 ml-4 tracking-[0.2em]">Reference / Reason</label>
                       <textarea 
                         required
                         value={reason}
                         onChange={(e) => setReason(e.target.value)}
                         placeholder="Enter detailed reason for movement..."
                         className="w-full bg-slate-50 border-3 border-transparent rounded-[24px] py-8 px-10 text-lg font-bold text-brand-navy focus:bg-white focus:border-brand-primary transition-all outline-none min-h-[140px] resize-none shadow-inner"
                       />
                    </div>
                    <div className="flex gap-6">
                      <button 
                        type="button"
                        onClick={() => setShowMoveForm(false)}
                        className="px-10 py-6 bg-slate-50 text-slate-500 rounded-[24px] font-black text-sm uppercase tracking-widest"
                      >
                        Cancel
                      </button>
                      <button 
                        type="submit"
                        disabled={loading || !amount || !reason}
                        className={`flex-1 py-7 rounded-[24px] font-black uppercase tracking-[0.3em] text-sm text-black shadow-2xl transition-all hover:brightness-110 active:scale-95 disabled:opacity-50
                          ${moveType === 'drop' ? 'bg-brand-success shadow-brand-success/30' : 'bg-brand-error shadow-brand-error/30'}`}
                      >
                         {loading ? <Loader2 className="w-7 h-7 animate-spin mx-auto text-black" /> : `Post ${moveType === 'drop' ? 'Deposit' : 'Withdrawal'}`}
                      </button>
                    </div>
                 </form>
              </div>
           </div>
        </div>
      )}

      <CloseTillModal 
        isOpen={isCloseTillOpen}
        onClose={() => setIsCloseTillOpen(false)}
      />
    </div>
  );
}

const SummaryCard = ({ icon: Icon, label, value, color }) => {
  const colorMap = {
    success: 'border-brand-success/30 text-brand-success',
    primary: 'border-brand-primary/30 text-brand-primary',
    error: 'border-brand-error/30 text-brand-error'
  };

  const bgMap = {
    success: 'bg-brand-success/5',
    primary: 'bg-brand-primary/5',
    error: 'bg-brand-error/5'
  };

  return (
    <div className={`p-10 rounded-[40px] border-2 flex flex-col gap-6 shadow-sm hover:shadow-md transition-all duration-300 ${colorMap[color]} bg-white`}>
       <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border-2 ${bgMap[color]} ${colorMap[color]}`}>
          <Icon className="w-7 h-7" />
       </div>
       <div>
         <div className="text-[12px] font-black uppercase tracking-[0.3em] text-slate-400 mb-2">{label}</div>
         <div className="text-4xl font-black tabular-nums tracking-tighter text-brand-navy">{value}</div>
       </div>
    </div>
  );
};

const StatusRow = ({ label, value, highlight }) => (
  <div className="flex flex-col gap-2">
    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">{label}</span>
    <span className={`text-base font-bold tracking-tight ${highlight ? 'text-brand-primary text-2xl' : 'text-brand-navy'}`}>
      {value}
    </span>
  </div>
);
