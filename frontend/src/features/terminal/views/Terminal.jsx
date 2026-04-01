import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ShoppingBag, 
  RotateCcw, 
  RefreshCw, 
  Pause, 
  Calculator, 
  LogOut, 
  MoreHorizontal,
  LayoutGrid
} from 'lucide-react';
import { usePOS } from '../context/POSContext';
import { useAuth } from '../../auth/context/AuthContext';
import CloseTillModal from '../components/CloseTillModal';
import TillManagementModal from '../components/TillManagementModal';
import { 
  GridButton, 
  TerminalTopStrip, 
  TerminalBottomStrip 
} from '../components/TerminalHomeComponents';

/**
 * Terminal - Redesigned High-Priority Home Screen
 * Implements a 2-column touch grid with clear hierarchy.
 */
export default function Terminal() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { activeSession } = usePOS();
  
  const [isCloseTillOpen, setIsCloseTillOpen] = useState(false);
  const [isTillManagementOpen, setIsTillManagementOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));

  // Keep time updated
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="h-screen flex flex-col bg-[#F3F4F6] overflow-hidden font-sans select-none">
      
      {/* ─── Main Action Grid ─── */}
      <main className="flex-1 p-[8px] overflow-y-auto no-scrollbar">
        <div className="max-w-[1200px] mx-auto grid grid-cols-2 gap-[8px]">
          
          {/* Row 1: Primary High-Priority Action */}
          <GridButton 
            variant="primary"
            fullWidth
            icon={ShoppingBag}
            label="New Sale"
            onClick={() => navigate('/pos/sale')}
          />

          {/* Row 2: Tactical Inventory Actions */}
          <GridButton 
            variant="secondary"
            icon={RotateCcw}
            label="Returns"
            onClick={() => navigate('/returns')}
          />
          <GridButton 
            variant="secondary"
            icon={RefreshCw}
            label="Exchange"
            onClick={() => navigate('/exchanges')}
          />

          {/* Row 3: Management & Pause Actions */}
          <GridButton 
            variant="secondary"
            icon={Pause}
            label="Held Bills"
            onClick={() => navigate('/pos/sale')} // In a real app, this would filter for held transactions
          />
          <GridButton 
            variant="secondary"
            icon={Calculator}
            label="Cash Lift/Drop"
            onClick={() => setIsTillManagementOpen(true)}
          />

          {/* Row 4: Shift Termination & Utils */}
          <GridButton 
            variant="danger"
            icon={LogOut}
            label="End Shift"
            onClick={() => setIsCloseTillOpen(true)}
          />
          <GridButton 
            variant="utility"
            icon={MoreHorizontal}
            label="More"
            onClick={() => {}} 
          />

        </div>

        {/* Empty state filler if screen is large - subtle industrial hint */}
        <div className="mt-12 flex flex-col items-center justify-center opacity-10">
          <LayoutGrid className="w-24 h-24 text-[#6B7280]" />
          <p className="text-[14px] font-bold uppercase tracking-[0.4em] mt-4">Terminal Dashboard Protocol</p>
        </div>
      </main>

      {/* ─── Modals ─── */}
      <CloseTillModal 
        isOpen={isCloseTillOpen}
        onClose={() => setIsCloseTillOpen(false)}
      />

      <TillManagementModal 
        isOpen={isTillManagementOpen}
        onClose={() => setIsTillManagementOpen(false)}
      />

    </div>
  );
}
