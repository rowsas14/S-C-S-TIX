import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ChevronLeft, Search, Barcode, RotateCcw, 
  Trash2, RefreshCw, CheckCircle2, 
  CreditCard, Banknote, HelpCircle,
  Plus, Minus, X, Loader2, ArrowRight 
} from 'lucide-react';
import { useAuth } from '../../../features/auth/context/AuthContext';
import { useToast } from '../../../shared/context/ToastContext';
import RefundMethodModal from '../components/RefundMethodModal';
import { usePOS } from '../context/POSContext';
import { returnsService } from '../services/returnsService';

/**
 * Exchanges - Immersive Industrial Unified Shell
 * Integrated with Backend API for real-time Returns & Exchange workflow.
 */
export default function Exchanges() {
  const navigate = useNavigate();
  const { token, outletId } = useAuth();
  const { activeSession } = usePOS();
  const toast = useToast();
  
  // ═══ CORE STATES ═══
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [returnBasket, setReturnBasket] = useState([]); 
  const [exchangeBasket, setExchangeBasket] = useState([]); 
  const [mode, setMode] = useState('exchange'); 
  const [exchangeSearch, setExchangeSearch] = useState('');
  const [exchangeResults, setExchangeResults] = useState([]);
  const [refundMethod, setRefundMethod] = useState('cash');

  // UI States
  const [isLoading, setIsLoading] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSearchingExchange, setIsSearchingExchange] = useState(false);
  const [isRefundModalOpen, setIsRefundModalOpen] = useState(false);

  // ═══ WORKFLOW LOGIC ═══
  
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

  const addToExchange = (product) => {
    const exists = exchangeBasket.find(i => i.id === product.id);
    if (exists) {
       setExchangeBasket(exchangeBasket.map(i => i.id === product.id ? {...i, qty: i.qty + 1} : i));
    } else {
       setExchangeBasket([...exchangeBasket, { 
           id: product.id,
           variantId: null,
           name: product.name,
           price: Number(product.retailPrice),
           qty: 1 
       }]);
    }
    setExchangeSearch('');
  };

  const handleProcessWithMethod = async (method) => {
      setRefundMethod(method);
      setIsRefundModalOpen(false);
      setTimeout(() => {
          handleProcess(method);
      }, 100);
  };

  const handleProcess = async (overrideMethod = null) => {
    if (returnBasket.length === 0) return;
    if (!activeSession) {
        toast.error("Please ensure a till session is open.");
        return;
    }
    setIsProcessing(true);

    try {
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
            refundMethod: overrideMethod || refundMethod
        };
        const res = await returnsService.processExchange(payload, token);
        if (res.status === 'success' || res.id) {
            toast.success("Exchange completed successfully");
            setSelectedInvoice(null);
            setReturnBasket([]);
            setExchangeBasket([]);
        } else {
            toast.error(res.message || "Failed to process exchange");
        }
    } catch (err) {
        toast.error("Internal service error during processing");
    } finally {
        setIsProcessing(false);
    }
  };

  const returnSubtotal = returnBasket.reduce((acc, item) => acc + (item.price * item.returnQty), 0);
  const returnTotal = returnSubtotal + (returnSubtotal * 0.2); 
  const exchangeSubtotal = exchangeBasket.reduce((acc, item) => acc + (item.price * item.qty), 0);
  const differenceValue = exchangeSubtotal - returnTotal;

  return (
    <div className="h-screen flex flex-col bg-[#F3F4F6] overflow-hidden font-sans select-none relative">
      <div className="flex-1 flex gap-3 p-[11px] overflow-hidden">
        <div className="w-[60%] bg-white rounded-[8px] border flex flex-col overflow-hidden">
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
                placeholder="Search invoice to begin exchange..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-[48px] pl-12 pr-4 bg-white border rounded-[8px] text-[16px] font-bold outline-none focus:border-blue-600 transition-all"
              />
            </div>
          </div>
          {selectedInvoice ? (
            <div className="p-4 flex flex-col h-full">
               <div className="bg-[#EFF6FF] p-4 rounded-lg flex justify-between mb-6">
                  <div>
                    <h2 className="text-xl font-black">{selectedInvoice.id}</h2>
                    <div className="flex items-center gap-2 mt-0.5">
                      <p className="text-sm font-bold text-gray-500">{selectedInvoice.customer}</p>
                      <span className="w-1 h-1 bg-blue-300 rounded-full"></span>
                      <p className="text-[11px] font-black text-blue-700 uppercase tracking-widest">
                        {selectedInvoice.itemCount} Items • {selectedInvoice.totalUnits} Units • {selectedInvoice.amount} Paid
                      </p>
                    </div>
                  </div>
                  <button onClick={() => setSelectedInvoice(null)}><X className="text-blue-600" /></button>
               </div>
               <div className="flex-1 overflow-y-auto space-y-2">
                  {selectedInvoice.items.map(item => {
                    const isSelected = returnBasket.find(i => i.id === item.id);
                    return (
                      <button 
                        key={item.id}
                        onClick={() => toggleItemSelection(item)}
                        className={`w-full p-4 flex justify-between border rounded-lg ${isSelected ? 'border-blue-600 bg-blue-50' : 'bg-white'}`}
                      >
                         <div className="flex items-center gap-3">
                           <div className={`w-5 h-5 rounded-full border-2 ${isSelected ? 'bg-blue-600 border-blue-600' : ''}`} />
                           <div>
                             <p className="font-bold">{item.name}</p>
                             <div className="flex items-center gap-2 mt-0.5">
                                <span className="text-[10px] font-black text-gray-400 uppercase">Original Qty: {item.original_qty}</span>
                                <span className="w-1 h-1 bg-gray-200 rounded-full"></span>
                                <span className="text-[10px] font-bold text-blue-600 uppercase">Paid: £{(item.price * item.original_qty).toFixed(2)}</span>
                             </div>
                           </div>
                         </div>
                         <span className="font-black">£{item.price.toFixed(2)}</span>
                      </button>
                    );
                  })}
               </div>
               {returnBasket.length > 0 && (
                 <div className="mt-6 pt-6 border-t border-dashed">
                    <h3 className="text-sm font-black text-gray-500 mb-3 uppercase">Replacement Search</h3>
                    <input 
                      type="text" 
                      placeholder="Search replacement product..."
                      value={exchangeSearch}
                      onChange={(e) => setExchangeSearch(e.target.value)}
                      className="w-full h-12 px-4 border rounded-lg mb-2"
                    />
                    <div className="space-y-1">
                      {exchangeResults.map(p => (
                        <button key={p.id} onClick={() => addToExchange(p)} className="w-full h-12 px-4 border rounded-lg flex justify-between items-center text-sm font-bold hover:bg-blue-50">
                          <span>{p.name}</span>
                          <span>£{Number(p.retailPrice).toFixed(2)}</span>
                        </button>
                      ))}
                    </div>
                 </div>
               )}
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center opacity-30">
               <RefreshCw className="w-12 h-12 mb-4" />
               <p className="font-black uppercase tracking-widest">Select an invoice to start</p>
            </div>
          )}
        </div>

        <div className="w-[40%] bg-white rounded-[8px] border p-4 flex flex-col relative">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-black text-gray-500 uppercase tracking-widest">Exchange Summary</h3>
              <button 
                onClick={() => { setSelectedInvoice(null); setReturnBasket([]); setExchangeBasket([]); }}
                className="px-2 py-1 bg-[#FEF2F2] border border-[#FECACA] rounded-[4px] text-[10px] font-black text-[#DC2626] uppercase tracking-widest hover:bg-[#FEE2E2] active:scale-95 transition-all shadow-sm"
              >
                Clear All
              </button>
            </div>
           <div className="flex-1 overflow-y-auto space-y-2">
              {returnBasket.map(item => (
                <div key={item.id} className="p-3 border rounded-lg flex justify-between items-center">
                  <span className="font-bold truncate pr-4">{item.name}</span>
                  <span className="font-black text-red-600">-£{item.price.toFixed(2)}</span>
                </div>
              ))}
              {exchangeBasket.map(item => (
                <div key={item.id} className="p-3 border rounded-lg bg-blue-50 border-blue-200 flex justify-between items-center">
                  <span className="font-bold truncate pr-4">{item.name}</span>
                  <span className="font-black text-green-600">+£{item.price.toFixed(2)}</span>
                </div>
              ))}
           </div>
           
           <div className="space-y-2 px-1 text-[14px] font-bold text-[#6B7280] mb-6">
              <div className="flex justify-between">
                <span>Replacement Value</span>
                <span className="text-[#111827]">£{exchangeSubtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span>Original Refund Value</span>
                <span className="text-[#DC2626]">-£{returnTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Tax Adjustments</span>
                <span className="text-[#111827]">£0.00</span>
              </div>
              <div className="flex justify-between items-center pt-4 border-t mt-4">
                <div className="flex flex-col">
                   <span className="text-[18px] font-black text-[#111827] uppercase tracking-widest">Total Due</span>
                   <span className="text-[11px] font-bold text-[#9CA3AF] lowercase">
                      (Items: {exchangeBasket.length}, Quantity: {exchangeBasket.reduce((acc, i) => acc + i.qty, 0)})
                   </span>
                </div>
                <span className={`text-[32px] font-black tabular-nums ${differenceValue >= 0 ? 'text-[#111827]' : 'text-[#DC2626]'}`}>
                  £{differenceValue.toFixed(2)}
                </span>
              </div>
           </div>

           <div className="grid grid-cols-2 gap-2 mt-auto">
              <button 
                onClick={() => setIsRefundModalOpen(true)}
                disabled={returnBasket.length === 0 || isProcessing}
                className="h-[56px] rounded-[8px] border-2 border-[#E5E7EB] bg-white text-[#111827] font-black text-[13px] uppercase tracking-wider hover:bg-gray-50 active:scale-95 disabled:opacity-40 transition-all flex items-center justify-center gap-2"
              >
                {isProcessing ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Process Refund'}
              </button>
              <button 
                onClick={() => setIsRefundModalOpen(true)}
                disabled={returnBasket.length === 0 || exchangeBasket.length === 0 || isProcessing}
                className="h-[56px] rounded-[8px] border-2 border-[rgb(5,150,105)] bg-[rgb(5,150,105)] text-white font-black text-[13px] uppercase tracking-wider hover:bg-emerald-700 active:scale-95 disabled:opacity-40 transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-100"
              >
                {isProcessing ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Process Exchange'}
              </button>
           </div>

           <RefundMethodModal 
             isOpen={isRefundModalOpen}
             onClose={() => setIsRefundModalOpen(false)}
             onSelect={handleProcessWithMethod}
             amount={differenceValue < 0 ? Math.abs(differenceValue) : 0}
           />
        </div>
      </div>
    </div>
  );
}
