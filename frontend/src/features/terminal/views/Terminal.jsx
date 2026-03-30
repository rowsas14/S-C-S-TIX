import React from 'react';
import { useNavigate } from 'react-router-dom';
import TerminalLayout from '../../../layouts/TerminalLayout';
import TerminalCard from '../../../components/TerminalCard';
import { 
  ShoppingBag, 
  Truck, 
  RotateCcw, 
  RefreshCw, 
  CreditCard, 
  PackageSearch 
} from 'lucide-react';

export default function Terminal() {
  const navigate = useNavigate();

  return (
    <TerminalLayout>
      <div className="flex-1 flex flex-col gap-4 lg:gap-4 mb-2 min-h-0">
        
        {/* Top Row: Sale and Online Orders */}
        <div className="flex-[4] flex gap-4 lg:gap-4 min-h-0">
          <div className="flex-[8] flex min-h-0 transition-all duration-300">
            <TerminalCard
              variant="navy"
              title="Start a Sale"
              description="Start a new sale for a customer. Add items, apply discounts, then choose payment."
              actionText="Start Sale"
              onAction={() => navigate('/pos/sale')}
              icon={ShoppingBag}
              badge="Session #V-8829"
              className="flex-1"
            />
          </div>
          <div className="flex-[4] flex min-h-0 transition-all duration-300">
            <TerminalCard
              variant="light"
              title="Online Orders"
              description="Review incoming orders and prepare them for delivery."
              actionText="View Orders"
              icon={Truck}
              badge="12 awaiting action"
              className="flex-1"
            />
          </div>
        </div>

        {/* Bottom Row: Returns and Exchange */}
        <div className="flex-[3] flex gap-4 lg:gap-4 min-h-0">
          <div className="flex-1 flex min-h-0 transition-all duration-300">
            <TerminalCard
              title="Returns & Refunds"
              description="Process returns and issue refunds."
              actionText="Process Return"
              icon={RotateCcw}
              onAction={() => navigate('/returns')}
              className="flex-1 border-brand-orange/20"
            />
          </div>
          <div className="flex-1 flex min-h-0 transition-all duration-300">
            <TerminalCard
              title="Exchange Items"
              description="Select items to exchange for a new color or size."
              actionText="Start Exchange"
              icon={RefreshCw}
              onAction={() => navigate('/exchanges')}
              className="flex-1 border-brand-blue/20"
            />
          </div>
        </div>

      </div>
    </TerminalLayout>
    );
}
