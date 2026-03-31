import React from 'react';
import { useNavigate } from 'react-router-dom';
import TerminalLayout from '../../../layouts/TerminalLayout';
import TerminalCard from '../../../components/TerminalCard';
import { usePOS } from '../context/POSContext';
import { useAuth } from '../../auth/context/AuthContext';
import CloseTillModal from '../components/CloseTillModal';
import TillManagementModal from '../components/TillManagementModal';
import { 
  ShoppingBag, 
  Truck, 
  RotateCcw, 
  RefreshCw, 
  CreditCard, 
  PackageSearch,
  Calculator,
  User,
  ShieldCheck,
  ChevronRight,
  Monitor
} from 'lucide-react';

export default function Terminal() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { activeSession, tills, tillId } = usePOS();
  
  const [isCloseTillOpen, setIsCloseTillOpen] = React.useState(false);
  const [isTillManagementOpen, setIsTillManagementOpen] = React.useState(false);

  const selectedTill = tills.find(t => t.id === parseInt(tillId));
  const isSupervisor = ['cashier', 'supervisor', 'super_admin', 'store_admin'].includes(user?.role);

  return (
    <TerminalLayout>
      <div className="flex-1 flex flex-col gap-6 mb-4 min-h-0">
        
        {/* Top Row: Sale and Online Orders - Research-Backed Priority */}
        <div className="flex-[4] flex gap-6 min-h-0">
          <div className="flex-[8] flex min-h-0 transition-all duration-300">
            <TerminalCard
              variant="navy"
              title="Commence New Sale"
              description="Initiate an automated checkout session. Scan inventory, apply promotional logic, and reconcile payments."
              actionText="Initialize Session"
              onAction={() => navigate('/pos/sale')}
              icon={ShoppingBag}
              badge="Terminal Audit: Active"
              className="flex-1"
            />
          </div>
          <div className="flex-[4] flex min-h-0 transition-all duration-300">
            <TerminalCard
              variant="light"
              title="Cloud Orders"
              description="Process and fulfill incoming digital transactions awaiting logistics."
              actionText="View Stream"
              icon={Truck}
              badge="12 Pending Fulfillment"
              className="flex-1"
            />
          </div>
        </div>

        {/* Bottom Row: Returns and Exchange */}
        <div className="flex-[3] flex gap-6 min-h-0">
          <div className="flex-1 flex min-h-0 transition-all duration-300">
            <TerminalCard
              title="Inventory Returns"
              description="Recenter inventory and process fiscal refunds for verified transactions."
              actionText="Process Return"
              icon={RotateCcw}
              onAction={() => navigate('/returns')}
              className="flex-1"
            />
          </div>
          <div className="flex-1 flex min-h-0 transition-all duration-300">
            <TerminalCard
              title="Product Exchange"
              description="Execute item substitutions and reconcile balance differentials."
              actionText="Start Exchange"
              icon={RefreshCw}
              onAction={() => navigate('/exchanges')}
              className="flex-1"
            />
          </div>
        </div>

        {/* Management Bar - Research-Backed High Visibility */}
        <div className="flex-[1.5] flex min-h-0">
          <div className="flex-1 bg-white border-2 border-slate-100 rounded-[32px] p-8 shadow-sm flex items-center justify-between transition-all hover:border-brand-primary/20 group">
            <div className="flex items-center gap-8">
              <div className={`w-20 h-20 rounded-[24px] flex items-center justify-center transition-all shadow-inner
                ${activeSession ? 'bg-brand-success/10 text-brand-success' : 'bg-slate-50 text-slate-200'}`}>
                <Calculator className="w-10 h-10" strokeWidth={2.5} />
              </div>
              <div>
                <div className="flex items-center gap-4 mb-2">
                  <h3 className="text-2xl font-black text-brand-navy tracking-tight">Terminal Audit & Cash Protocol</h3>
                  {activeSession && (
                    <span className="px-4 py-1.5 bg-brand-success text-black text-[11px] font-black uppercase tracking-[0.2em] rounded-xl border border-brand-success/30 shadow-sm">Audit Active</span>
                  )}
                </div>
                <div className="flex items-center gap-6 text-[11px] font-black text-slate-400 uppercase tracking-[0.3em]">
                  <span className="flex items-center gap-2.5"><Monitor className="w-4 h-4 text-slate-300" /> {selectedTill?.name || 'Hardware Not Assigned'}</span>
                  {activeSession && (
                    <>
                      <div className="w-1.5 h-1.5 bg-slate-200 rounded-full"></div>
                      <span className="flex items-center gap-2.5 text-slate-500"><User className="w-4 h-4 text-brand-primary" /> Operator: {user.name}</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-5">
              {activeSession ? (
                <>
                  {isSupervisor && (
                    <button 
                      onClick={() => setIsTillManagementOpen(true)}
                      className="px-8 py-5 bg-white border-3 border-brand-secondary/20 text-brand-secondary rounded-[24px] font-black text-[11px] uppercase tracking-[0.2em] hover:bg-brand-secondary/5 transition-all flex items-center gap-3 shadow-sm"
                    >
                      <ShieldCheck className="w-5 h-5" />
                      Auditor Lift/Drop
                    </button>
                  )}
                  <button 
                    onClick={() => setIsCloseTillOpen(true)}
                    className="px-8 py-5 bg-brand-error/10 text-brand-error border-3 border-transparent rounded-[24px] font-black text-[11px] uppercase tracking-[0.2em] hover:bg-brand-error/20 transition-all shadow-sm flex items-center gap-3"
                  >
                    Terminate Shift
                  </button>
                </>
              ) : (
                <button 
                  onClick={() => navigate('/pos/sale')}
                  className="px-10 py-5 bg-brand-primary text-white rounded-[24px] font-black text-[11px] uppercase tracking-[0.3em] shadow-2xl shadow-brand-primary/20 transition-all hover:brightness-110 active:scale-95 flex items-center gap-3"
                >
                  Authorize Terminal Session
                  <ChevronRight className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>
        </div>

      </div>

      <CloseTillModal 
        isOpen={isCloseTillOpen}
        onClose={() => setIsCloseTillOpen(false)}
      />

      <TillManagementModal 
        isOpen={isTillManagementOpen}
        onClose={() => setIsTillManagementOpen(false)}
      />
    </TerminalLayout>
    );
}
