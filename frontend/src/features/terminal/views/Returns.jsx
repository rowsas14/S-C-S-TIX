import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  TerminalSplitLayout
} from '../components/TerminalHomeComponents';
import { 
  ChevronLeft, Search, Barcode, RotateCcw, 
  Trash2, RefreshCw, CheckCircle2, User, 
  CreditCard, Banknote, AlertTriangle, HelpCircle,
  Plus, Minus, X, Loader2
} from 'lucide-react';
import { useAuth } from '../../../features/auth/context/AuthContext';
import { useToast } from '../../../shared/context/ToastContext';
import { usePOS } from '../context/POSContext';
import { returnsService } from '../services/returnsService';
import RefundMethodModal from '../components/RefundMethodModal';

/**
 * Returns & Exchange - Unified Industrial POS View
 * Integrated with Backend API for real-time Returns & Exchange workflow.
 */
export default function Returns() {
  const navigate = useNavigate();
  const { token, outletId } = useAuth();
  const { activeSession } = usePOS();
  const toast = useToast();
  
  // ═══ CORE STATES ═══
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [returnBasket, setReturnBasket] = useState([]); // Items being returned/exchanged
  const [exchangeBasket, setExchangeBasket] = useState([]); // Replacement items
  const [mode, setMode] = useState('return'); // 'return' or 'exchange'
  const [exchangeSearch, setExchangeSearch] = useState('');
  const [exchangeResults, setExchangeResults] = useState([]);
  const [refundMethod, setRefundMethod] = useState('cash'); // Default refund method
  
  // UI States
  const [isLoading, setIsLoading] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSearchingExchange, setIsSearchingExchange] = useState(false);
  const [isRefundModalOpen, setIsRefundModalOpen] = useState(false);

  // ═══ WORKFLOW LOGIC ═══
  
  // Handle main search (Debounced)
  useEffect(() => {
    const timer = setTimeout(async () => {
      if (searchQuery.length > 2) {
        setIsLoading(true);
        const results = await returnsService.searchSales(searchQuery, token);
        setSearchResults(results);
        setIsLoading(false);
      } else {
        setSearchResults([]);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [searchQuery, token]);

  // Handle replacement search (Debounced)
  useEffect(() => {
    const timer = setTimeout(async () => {
      if (exchangeSearch.length > 1) {
        setIsSearchingExchange(true);
        const results = await returnsService.searchProducts(exchangeSearch, token);
        setExchangeResults(results);
        setIsSearchingExchange(false);
      } else {
        setExchangeResults([]);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [exchangeSearch, token]);

  const selectInvoice = async (invoice) => {
    setIsLoading(true);
    try {
        const fullData = await returnsService.getSaleDetails(invoice.id, token);
        if (fullData) {
            // Map backend Sale to UI format
            const mappedInvoice = {
                id: fullData.saleRef,
                dbId: fullData.id,
                customer: `Customer #${fullData.id}`,
                amount: `£${Number(fullData.total).toFixed(2)}`,
                itemCount: fullData.lines.length,
                totalUnits: fullData.lines.reduce((acc, line) => acc + Number(line.qty), 0),
                time: new Date(fullData.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                date: new Date(fullData.createdAt).toLocaleDateString(),
                payment_method: fullData.payments?.[0]?.method || 'Cash',
                items: fullData.lines.map(line => ({
                    id: line.id,
                    productId: line.productId,
                    variantId: line.variantId,
                    name: line.variant?.variantName || line.product?.name || 'Unknown Item',
                    price: Number(line.unitPrice),
                    original_qty: Number(line.qty)
                }))
            };
            setSelectedInvoice(mappedInvoice);
            setSearchQuery('');
            setReturnBasket([]);
            setExchangeBasket([]);
        }
    } catch (err) {
        toast.error("Failed to load invoice details");
    } finally {
        setIsLoading(false);
    }
  };

  const toggleItemSelection = (item) => {
    const exists = returnBasket.find(i => i.id === item.id);
    if (exists) {
      setReturnBasket(returnBasket.filter(i => i.id !== item.id));
    } else {
      setReturnBasket([...returnBasket, { ...item, returnQty: 1 }]);
    }
  };

  const updateReturnQty = (itemId, delta) => {
    setReturnBasket(returnBasket.map(item => {
      if (item.id === itemId) {
        const newQty = Math.max(1, Math.min(item.original_qty, item.returnQty + delta));
        return { ...item, returnQty: newQty };
      }
      return item;
    }));
  };

  const addToExchange = (product) => {
    const exists = exchangeBasket.find(i => i.id === product.id);
    if (exists) {
       setExchangeBasket(exchangeBasket.map(i => i.id === product.id ? {...i, qty: i.qty + 1} : i));
    } else {
       setExchangeBasket([...exchangeBasket, { 
           id: product.id,
           variantId: null, // Basic product replacement
           name: product.name,
           price: Number(product.retailPrice),
           qty: 1 
       }]);
    }
    setExchangeSearch('');
  };

  const clearState = () => {
    setSelectedInvoice(null);
    setSearchQuery('');
    setReturnBasket([]);
    setExchangeBasket([]);
    setMode('return');
  };

  const handleProcessWithMethod = async (method) => {
    setRefundMethod(method);
    setIsRefundModalOpen(false);
    setTimeout(() => {
        handleProcess(method);
    }, 100);
  };

  const handleProcess = async (overrideMethod = null) => {
    const methodToUse = overrideMethod || refundMethod;
    if (returnBasket.length === 0) return;
    if (!activeSession) {
        toast.error("Please ensure a till session is open.");
        return;
    }
    setIsProcessing(true);

    try {
        if (mode === 'return') {
            const payload = {
                saleRef: selectedInvoice.id,
                outletId: outletId,
                tillSessionId: activeSession.id,
                reason: "Customer Return (POS)",
                items: returnBasket.map(item => ({
                    saleLineId: item.id,
                    qty: item.returnQty,
                    restock: true
                })),
                refundMethod: methodToUse
            };
            const res = await returnsService.processReturn(payload, token);
            if (res.status === 'success' || res.id) {
                toast.success("Refund processed successfully");
                clearState();
            } else {
                toast.error(res.message || "Failed to process refund");
            }
        } else {
            // Exchange mode
            const payload = {
                saleRef: selectedInvoice.id,
                outletId: outletId,
                tillSessionId: activeSession.id,
                reason: "Customer Exchange (POS)",
                returnItems: returnBasket.map(item => ({
                    saleLineId: item.id,
                    qty: item.returnQty,
                    restock: true
                })),
                newItems: exchangeBasket.map(item => ({
                    productId: item.id,
                    variantId: item.variantId || null,
                    qty: item.qty,
                    price: item.price
                })),
                refundMethod: methodToUse
            };
            const res = await returnsService.processExchange(payload, token);
            if (res.status === 'success' || res.id) {
                toast.success("Exchange completed successfully");
                clearState();
            } else {
                toast.error(res.message || "Failed to process exchange");
            }
        }
    } catch (err) {
        toast.error("Internal service error during processing");
    } finally {
        setIsProcessing(false);
    }
  };

  // ═══ CALCULATIONS ═══
  const returnSubtotal = returnBasket.reduce((acc, item) => acc + (item.price * item.returnQty), 0);
  const returnTax = returnSubtotal * 0.2; // Mock 20%
  const returnTotal = returnSubtotal + returnTax;

  const exchangeSubtotal = exchangeBasket.reduce((acc, item) => acc + (item.price * item.qty), 0);
  const differenceValue = exchangeSubtotal - returnTotal;

  // ═══ RENDER HELPERS ═══

  const renderEmptyState = () => (
    <div className="flex-1 flex flex-col items-center justify-center p-10 opacity-30 select-none animate-in fade-in duration-500">
      <div className="w-24 h-24 bg-white border border-[#E5E7EB] rounded-full flex items-center justify-center mb-6 shadow-sm">
        <RefreshCw className="w-10 h-10 text-[#6B7280]" strokeWidth={1.5} />
      </div>
      <h3 className="text-[18px] font-bold text-[#111827] uppercase tracking-wider mb-2">Scan receipt or search invoice to begin</h3>
      <p className="text-[14px] text-[#6B7280] font-medium">Completed sale items will appear here</p>
    </div>
  );

  const renderSearchResults = () => (
    <div className="flex-1 flex flex-col p-4 animate-in slide-in-from-bottom-4 duration-300 overflow-hidden">
      <div className="flex items-center justify-between mb-4 px-2">
        <h3 className="text-[16px] font-bold text-[#111827] uppercase tracking-[0.2em]">Search Results</h3>
        {isLoading ? (
            <Loader2 className="w-5 h-5 text-[#2563EB] animate-spin" />
        ) : (
            <span className="text-[12px] font-bold text-[#6B7280] uppercase bg-[#F3F4F6] px-3 py-1 rounded-full">{searchResults.length} Match</span>
        )}
      </div>
      <div className="flex-1 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
        {searchResults.map(inv => (
          <button 
            key={inv.id}
            onClick={() => selectInvoice(inv)}
            className="w-full h-[60px] px-4 flex items-center justify-between bg-white border border-[#E5E7EB] rounded-[8px] hover:border-[#2563EB] hover:bg-[#EFF6FF] active:scale-[0.99] transition-all group"
          >
            <div className="flex items-center gap-6">
              <span className="text-[16px] font-bold text-[#111827] w-20 text-left">{inv.saleRef}</span>
              <span className="text-[15px] font-semibold text-[#111827] w-28 text-left truncate">Customer #{inv.id}</span>
              <span className="text-[14px] font-bold text-[#6B7280] w-16 text-left">{new Date(inv.createdAt).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</span>
            </div>
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2 text-[#6B7280] group-hover:text-[#2563EB]">
                {inv.payments?.[0]?.method === 'Card' ? <CreditCard className="w-4 h-4" /> : <Banknote className="w-4 h-4" />}
                <span className="text-[13px] font-bold uppercase tracking-widest">{inv.payments?.[0]?.method || 'Cash'}</span>
              </div>
              <span className="text-[16px] font-extrabold text-[#111827] w-24 text-right tabular-nums">£{Number(inv.total).toFixed(2)}</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );

  const renderSelectedInvoice = () => (
    <div className="flex-1 flex flex-col p-4 overflow-hidden animate-in fade-in duration-500">
      <div className="mb-8">
        <h3 className="text-[16px] font-black text-[#111827] uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
          <div className="w-1.5 h-6 bg-[#2563EB] rounded-full"></div>
          Selected Invoice
        </h3>
        <div className="bg-[#EFF6FF] border border-[#2563EB]/20 rounded-[8px] p-4 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <span className="text-[20px] font-black text-[#111827]">{selectedInvoice.id}</span>
            <div className="h-6 w-[1px] bg-[#2563EB]/20"></div>
            <div>
              <p className="text-[14px] font-black text-[#111827]">{selectedInvoice.customer}</p>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-[11px] font-bold text-[#6B7280] uppercase tracking-widest">{selectedInvoice.payment_method} • {selectedInvoice.time}</span>
                <span className="w-1 h-1 bg-[#D1D5DB] rounded-full"></span>
                <span className="text-[11px] font-black text-[#2563EB] uppercase tracking-widest">
                  {selectedInvoice.itemCount} Items • {selectedInvoice.totalUnits} Units • {selectedInvoice.amount} Paid
                </span>
              </div>
            </div>
          </div>
          <button onClick={() => setSelectedInvoice(null)} className="p-2 hover:bg-white rounded-full transition-colors">
            <X className="w-5 h-5 text-[#2563EB]" />
          </button>
        </div>
      </div>

      <div className="flex-1 flex flex-col min-h-0">
        <div className="flex items-center justify-between mb-3 px-1 text-[11px] font-black text-[#6B7280] uppercase tracking-[0.2em]">
          <span>Select Items To Action</span>
          <span>Price Per Unit</span>
        </div>
        <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
          {selectedInvoice.items.map(item => {
            const isSelected = returnBasket.find(i => i.id === item.id);
            return (
              <button 
                key={item.id}
                onClick={() => toggleItemSelection(item)}
                className={`w-full min-h-[64px] px-4 flex items-center justify-between border rounded-[8px] transition-all active:scale-[0.99] text-left group
                  ${isSelected ? 'border-[#2563EB] bg-[#EFF6FF]' : 'border-[#E5E7EB] bg-white hover:border-[#D1D5DB]'}`}
              >
                <div className="flex items-center gap-4">
                  <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors
                    ${isSelected ? 'bg-[#2563EB] border-[#2563EB]' : 'border-[#D1D5DB]'}`}>
                    {isSelected && <CheckCircle2 className="w-4 h-4 text-white" />}
                  </div>
                  <div>
                    <p className="text-[15px] font-bold text-[#111827]">{item.name}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <p className="text-[11px] font-black text-[#6B7280] uppercase tracking-widest">Qty: {item.original_qty}</p>
                      <span className="w-1 h-1 bg-[#D1D5DB] rounded-full"></span>
                      <p className="text-[11px] font-bold text-[#2563EB] uppercase tracking-widest">Total Paid: £{(item.price * item.original_qty).toFixed(2)}</p>
                    </div>
                  </div>
                </div>
                <span className="text-[16px] font-extrabold text-[#111827]">£{item.price.toFixed(2)}</span>
              </button>
            );
          })}
        </div>
      </div>

      {mode === 'exchange' && (
        <div className="mt-6 pt-6 border-t-2 border-dashed border-[#E5E7EB] animate-in slide-in-from-bottom-4">
          <h3 className="text-[16px] font-black text-[#111827] uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
            <RefreshCw className={`w-5 h-5 text-[#2563EB] ${isSearchingExchange ? 'animate-spin' : ''}`} />
            Replacement Search
          </h3>
          <div className="relative group mb-4">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#9CA3AF] group-focus-within:text-[#2563EB] transition-colors" />
            <input 
              type="text" 
              placeholder="Search replacement product / barcode..."
              value={exchangeSearch}
              onChange={(e) => setExchangeSearch(e.target.value)}
              className="w-full h-[56px] pl-12 pr-4 bg-white border border-[#D1D5DB] rounded-[8px] text-[15px] font-semibold text-[#111827] focus:border-[#2563EB] outline-none shadow-sm"
            />
          </div>
          {exchangeResults.length > 0 && (
            <div className="space-y-1 mb-4">
              {exchangeResults.map(p => (
                <button 
                  key={p.id}
                  onClick={() => addToExchange(p)}
                  className="w-full h-[52px] px-4 flex items-center justify-between bg-white border border-[#E5E7EB] rounded-[8px] hover:border-[#2563EB] hover:bg-[#EFF6FF] transition-all"
                >
                  <span className="text-[14px] font-bold text-[#111827]">{p.name}</span>
                  <div className="flex items-center gap-4">
                    <span className="text-[14px] font-extrabold text-[#111827]">£{Number(p.retailPrice).toFixed(2)}</span>
                    <div className="w-8 h-8 bg-[#2563EB] text-white rounded-md flex items-center justify-center">
                       <Plus className="w-4 h-4" />
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );

  return (
    <div className="h-screen flex flex-col bg-[#F3F4F6] overflow-hidden font-sans select-none relative">
      <div className="flex-1 flex gap-3 p-[11px] overflow-hidden">
        <div className="w-[60%] bg-white rounded-[8px] border border-[#E5E7EB] shadow-sm overflow-hidden flex flex-col">
          {/* Integrated Workspace Header */}
          <div className="h-[72px] bg-white border-b border-[#E5E7EB] flex items-center px-4 gap-4">
            <button 
              onClick={() => navigate('/pos')} 
              className="w-[48px] h-[48px] flex items-center justify-center bg-[#F3F4F6] border rounded-[8px] hover:bg-gray-100 transition-colors"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#9CA3AF]" />
              <input 
                type="text" 
                placeholder="Scan receipt or search invoice / phone"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-[48px] pl-12 pr-4 bg-white border rounded-[8px] text-[16px] font-bold outline-none focus:border-blue-600 transition-all"
              />
            </div>
          </div>
          {!selectedInvoice && searchQuery.length <= 2 && renderEmptyState()}
          {!selectedInvoice && searchQuery.length > 2 && renderSearchResults()}
          {selectedInvoice && renderSelectedInvoice()}
        </div>

        <div className="w-[40%] bg-white rounded-[8px] border border-[#E5E7EB] shadow-sm overflow-hidden flex flex-col relative">
          <div className="flex-1 flex flex-col p-4 custom-scrollbar overflow-y-auto">
            <div className="flex-1 flex flex-col min-h-0">
               <div className="flex items-center justify-between mb-3 px-1">
                 <h3 className="text-[12px] font-black text-[#6B7280] uppercase tracking-[0.2em]">Items To Process</h3>
                 <button 
                   onClick={clearState}
                   className="px-2 py-1 bg-[#FEF2F2] border border-[#FECACA] rounded-[4px] text-[10px] font-black text-[#DC2626] uppercase tracking-widest hover:bg-[#FEE2E2] active:scale-95 transition-all shadow-sm"
                 >
                   Clear All
                 </button>
               </div>
               {returnBasket.length === 0 ? (
                 <div className="flex-1 border-2 border-dashed border-[#E5E7EB] rounded-[8px] flex flex-col items-center justify-center p-6 opacity-30">
                    <Trash2 className="w-10 h-10 mb-2" />
                    <p className="text-[12px] font-bold uppercase tracking-widest">Awaiting Selection</p>
                 </div>
               ) : (
                 <div className="space-y-2">
                    {returnBasket.map(item => (
                      <div key={item.id} className="p-3 bg-white border border-[#E5E7EB] rounded-[8px] flex items-center justify-between animate-in zoom-in-95">
                        <div className="flex-1 pr-2">
                           <p className="text-[14px] font-bold text-[#111827] leading-tight line-clamp-1">{item.name}</p>
                           <p className="text-[14px] font-black text-[#2563EB] mt-1">£{(item.price * item.returnQty).toFixed(2)}</p>
                        </div>
                        <div className="flex items-center gap-3">
                           <button onClick={() => updateReturnQty(item.id, -1)} className="w-10 h-10 flex items-center justify-center border rounded-lg"><Minus className="w-4 h-4" /></button>
                           <span className="text-[18px] font-black w-6 text-center">{item.returnQty}</span>
                           <button onClick={() => updateReturnQty(item.id, 1)} className="w-10 h-10 flex items-center justify-center border rounded-lg"><Plus className="w-4 h-4" /></button>
                        </div>
                      </div>
                    ))}
                    {exchangeBasket.map(item => (
                       <div key={item.id} className="p-3 bg-[#EFF6FF] border border-[#2563EB]/20 rounded-[8px] flex items-center justify-between border-dashed">
                        <div className="flex-1 pr-2"><p className="text-[14px] font-bold text-[#111827] leading-tight">{item.name}</p></div>
                        <span className="text-[12px] font-black text-[#2563EB] uppercase">Replacment</span>
                      </div>
                    ))}
                 </div>
               )}
            </div>

            {selectedInvoice && (
              <div className="mb-8 overflow-hidden bg-[#F8FAFC] p-4 rounded-lg border border-[#E5E7EB]">
                 <span className="text-[11px] font-black text-[#6B7280] uppercase tracking-widest block mb-4">Action Summary</span>
                 <div className="space-y-3">
                   {returnBasket.map(item => (
                     <div key={item.id} className="flex justify-between items-center bg-white p-3 rounded-lg border border-[#F1F5F9] shadow-sm">
                        <div>
                          <p className="text-[13px] font-black text-[#111827] leading-none mb-1">{item.name}</p>
                          <p className="text-[10px] font-bold text-[#6B7280]">QTY TO RETURN: {item.returnQty}</p>
                        </div>
                        <span className="text-[14px] font-extrabold text-[#2563EB]">£{(item.price * item.returnQty).toFixed(2)}</span>
                     </div>
                   ))}
                 </div>
              </div>
            )}

            <div className="mt-auto border-t-2 border-[#F3F4F6] pt-6 mb-4">
              <div className="flex items-center justify-between mb-4">
                 <h3 className="text-[16px] font-black text-[#111827] uppercase tracking-[0.2em] font-sans">
                   {mode === 'return' ? 'Return Summary' : 'Exchange Summary'}
                 </h3>
                 <HelpCircle className="w-5 h-5 text-[#9CA3AF]" />
              </div>
              <div className="space-y-2 px-1 text-[14px] font-bold text-[#6B7280]">
                {mode === 'return' ? (
                  <>
                    <div className="flex justify-between">
                      <span>Sub Total</span>
                      <span className="text-[#111827]">£{returnSubtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Tax</span>
                      <span className="text-[#111827]">£{returnTax.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Round Off</span>
                      <span className="text-[#111827]">£0.00</span>
                    </div>
                    <div className="flex justify-between items-center pt-4 border-t mt-2">
                      <div className="flex flex-col">
                        <span className="text-[18px] font-black text-[#111827] uppercase">Total</span>
                        <span className="text-[11px] font-bold text-[#9CA3AF] lowercase">
                          (Items: {returnBasket.length}, Quantity: {returnBasket.reduce((acc, i) => acc + i.returnQty, 0)})
                        </span>
                      </div>
                      <span className="text-[32px] font-black text-[#111827]">£{returnTotal.toFixed(2)}</span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex justify-between">
                      <span>Replacement Value</span>
                      <span className="text-[#111827]">£{exchangeSubtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Original Refund Value</span>
                      <span className="text-[#DC2626]">-£{returnTotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center pt-4 border-t mt-2">
                       <span className="text-[18px] font-black text-[#111827] uppercase tracking-widest">Difference Due</span>
                       <span className={`text-[32px] font-black ${differenceValue >= 0 ? 'text-[#111827]' : 'text-[#DC2626]'}`}>£{differenceValue.toFixed(2)}</span>
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 mt-2">
              <button 
                onClick={() => setIsRefundModalOpen(true)}
                disabled={returnBasket.length === 0 || isProcessing}
                className="h-[56px] rounded-[8px] border-2 border-[#E5E7EB] bg-white text-[#111827] font-black text-[14px] uppercase tracking-wider hover:bg-gray-50 active:scale-95 disabled:opacity-40 transition-all flex items-center justify-center gap-2"
              >
                {isProcessing ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Process Refund'}
              </button>
              <button 
                onClick={() => setIsRefundModalOpen(true)}
                disabled={returnBasket.length === 0 || isProcessing}
                className={`h-[56px] rounded-[8px] border-2 border-[#E5E7EB] bg-white text-[#111827] font-black text-[14px] uppercase tracking-wider hover:bg-gray-50 active:scale-95 disabled:opacity-40 transition-all flex items-center justify-center gap-2`}
              >
                Process Exchange
              </button>
            </div>

            <RefundMethodModal 
              isOpen={isRefundModalOpen}
              onClose={() => setIsRefundModalOpen(false)}
              onSelect={handleProcessWithMethod}
              amount={returnTotal}
            />

            {mode === 'exchange' && (
               <button 
                onClick={handleProcess}
                disabled={returnBasket.length === 0 || exchangeBasket.length === 0 || isProcessing}
                className="h-[64px] rounded-[8px] bg-[#059669] text-white font-black text-[18px] uppercase tracking-[0.2em] w-full flex items-center justify-center gap-2 mt-2 shadow-lg shadow-emerald-100"
              >
                {isProcessing ? <Loader2 className="w-6 h-6 animate-spin" /> : 'Process Exchange'}
              </button>
            )}
          </div>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #f3f4f6; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #d1d5db; border-radius: 20px; }
      `}} />
    </div>
  );
}
