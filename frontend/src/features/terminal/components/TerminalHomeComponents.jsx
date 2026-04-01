import React from 'react';
import { ChevronRight, Search, Barcode, ChevronLeft } from 'lucide-react';

export const GridButton = ({ 
  icon: Icon, 
  label, 
  onClick, 
  variant = 'secondary', 
  fullWidth = false,
  className = "" 
}) => {
  const baseStyles = "flex items-center justify-between px-6 rounded-[8px] transition-all active:scale-[0.98] cursor-pointer select-none font-bold";
  
  const variants = {
    primary: "h-[112px] bg-[#2563EB] text-white shadow-lg shadow-[#2563EB]/20 border-none",
    secondary: "h-[96px] bg-white border border-[#D1D5DB] text-[#111827] hover:bg-[#F9FAFB]",
    danger: "h-[96px] bg-[#FEF2F2] border border-[#DC2626]/20 text-[#DC2626] hover:bg-[#FEE2E2]",
    utility: "h-[96px] bg-[#F3F4F6] border border-[#D1D5DB] text-[#6B7280] hover:bg-[#E5E7EB]"
  };

  const textSizes = {
    primary: "text-[32px]",
    secondary: "text-[24px]",
    danger: "text-[24px]",
    utility: "text-[22px]"
  };

  const iconSizes = {
    primary: "w-10 h-10",
    secondary: "w-8 h-8",
    danger: "w-8 h-8",
    utility: "w-8 h-8"
  };

  return (
    <div 
      onClick={onClick}
      className={`${baseStyles} ${variants[variant]} ${fullWidth ? 'col-span-2' : 'col-span-1'} ${className}`}
    >
      <div className="flex items-center gap-4">
        {Icon && <Icon className={`${iconSizes[variant]} ${variant === 'primary' ? 'text-white' : 'text-current opacity-70'}`} />}
        <span className={`${textSizes[variant]} tracking-tight leading-none`}>{label}</span>
      </div>
      <ChevronRight className={`${iconSizes[variant]} opacity-30`} />
    </div>
  );
};

export const TerminalTopStrip = ({ cashier = "Cashier 1", shiftStatus = "Shift Open", time = "11:27" }) => (
  <header className="h-[60px] bg-white border-b border-[#D1D5DB] flex items-center justify-between px-4 shrink-0 shadow-sm">
    <div className="flex items-center gap-2">
      <div className="w-2.5 h-2.5 rounded-full bg-[#16A34A] animate-pulse shadow-[0_0_8px_rgba(22,163,74,0.4)]" />
      <h1 className="text-[20px] font-bold text-[#111827] tracking-tight">Register Home</h1>
    </div>
    <div className="flex items-center gap-8 text-[14px] font-semibold text-[#6B7280]">
      <div className="flex items-center gap-2 bg-[#F3F4F6] px-3 py-1.5 rounded-md border border-[#D1D5DB]/50">
        <span className="text-[#111827]">{cashier}</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="uppercase tracking-[0.05em] text-[12px] opacity-60">Status:</span>
        <span className="text-[#16A34A] font-bold">{shiftStatus}</span>
      </div>
      <div className="h-4 w-px bg-[#D1D5DB]" />
      <span className="text-[#111827] font-bold tabular-nums">{time}</span>
    </div>
  </header>
);

export const TerminalBottomStrip = ({ 
  scannerStatus = "Ready", 
  printerStatus = "OK", 
  onlineStatus = "Online" 
}) => (
  <footer className="h-[36px] bg-white border-t border-[#D1D5DB] flex items-center px-4 justify-between shrink-0">
    <div className="flex items-center gap-8">
      <StatusItem label="Scanner" value={scannerStatus} color="text-[#16A34A]" />
      <StatusItem label="Printer" value={printerStatus} color="text-[#16A34A]" />
      <StatusItem label="Terminal" value={onlineStatus} color="text-[#16A34A]" />
    </div>
    <span className="text-[13px] font-medium text-[#6B7280]">Terminal Protocol 7.2.1-Active</span>
  </footer >
);

const StatusItem = ({ label, value, color }) => (
  <div className="flex items-center gap-2 text-[13px] font-medium">
    <span className="text-[#6B7280]">{label}:</span>
    <span className={`${color} font-bold`}>{value}</span>
  </div>
);

export const TerminalSplitLayout = ({ leftContent, rightContent }) => (
  <div className="flex-1 flex gap-2 p-2 overflow-hidden bg-[#F3F4F6]">
    {/* ═══ LEFT: Primary Action Area (60%) ═══ */}
    <div className="w-[60%] flex flex-col bg-white rounded-[6px] border border-[#D1D5DB] overflow-hidden shadow-sm">
      {leftContent}
    </div>

    {/* ═══ RIGHT: Contextual Sidebar (40%) ═══ */}
    <div className="w-[40%] flex flex-col bg-white rounded-[6px] border border-[#D1D5DB] overflow-hidden shadow-sm">
      {rightContent}
    </div>
  </div>
);

export const InvoiceSearchBar = ({ onBack, placeholder = "Scan Receipt or Enter Invoice #" }) => (
  <div className="p-2 border-b border-[#D1D5DB] bg-white flex items-center gap-2">
    {onBack && (
      <button 
        onClick={onBack}
        className="w-[60px] h-[60px] shrink-0 flex items-center justify-center bg-[#F3F4F6] border border-[#D1D5DB] rounded-[8px] text-[#111827] active:scale-95 transition-all hover:bg-[#E5E7EB]"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>
    )}
    <div className="relative flex-1 group">
      <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#9CA3AF] group-focus-within:text-[#2563EB] transition-colors" />
      <input 
        type="text" 
        placeholder={placeholder}
        className="w-full h-[60px] pl-12 pr-12 bg-white border border-[#D1D5DB] rounded-[8px] text-[16px] font-semibold text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#2563EB] focus:ring-4 focus:ring-[#2563EB]/5 transition-all outline-none shadow-sm"
      />
      <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
        <Barcode className="w-6 h-6 text-[#2563EB]/40 animate-scanner-wave translate-y-[2px]" />
      </div>
    </div>
  </div>
);
