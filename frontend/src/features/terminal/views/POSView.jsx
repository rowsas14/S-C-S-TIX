import React, { useState, useEffect, useMemo, useRef } from 'react';
import { POSHeader, CategoryTabs, SearchBar } from '../components/NavComponents';
import { ProductCard } from '../components/ProductCard';
import { CartItem } from '../components/CartItem';
import { CartSummary } from '../components/CartSummary';
import { 
  RotateCcw, 
  ChevronLeft, 
  Search, 
  Loader2, 
  Pause, 
  ListOrdered, 
  Play, 
  X, 
  Monitor, 
  Calculator, 
  ArrowRight,
  AlertCircle,
  Layout
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../features/auth/context/AuthContext';
import { useToast } from '../../../shared/context/ToastContext';
import { usePOS } from '../context/POSContext';
import SessionModal from '../components/SessionModal';
import CheckoutModal from '../components/CheckoutModal';
import ReceiptModal from '../components/ReceiptModal';
import CloseTillModal from '../components/CloseTillModal';
import TillManagementModal from '../components/TillManagementModal';
// Removed HeldBillsModal as per user request for simpler dropdown

import '../styles/tablet-768.css';

export default function POSView() {
  const navigate = useNavigate();
  const { token, outletId } = useAuth();
  const { 
    activeSession, activeSale, addToCart, updateQty, completeSale, resetSale, 
    lastTouchedId, loading: posLoading, holdSale, resumeSale, suspendedSales,
    fetchTills
  } = usePOS();
  const toast = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [isCatalogOpen, setIsCatalogOpen] = useState(true);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);
  const [isHeldBillsOpen, setIsHeldBillsOpen] = useState(false);
  const [isCloseTillOpen, setIsCloseTillOpen] = useState(false);
  const [isTillManagementOpen, setIsTillManagementOpen] = useState(false);
  const [isSessionOpen, setIsSessionOpen] = useState(false);
  const [completedSaleData, setCompletedSaleData] = useState(null);
  const [initialPaymentMethod, setInitialPaymentMethod] = useState(null);
  const [activeCategory, setActiveCategory] = useState('all');

  const searchInputRef = useRef(null);
  const scannerBuffer = useRef('');

  // Map Backend Session lines to UI Cart format
  const cart = useMemo(() => {
    if (!activeSale || !activeSale.lines) return [];

    const sortedLines = [...activeSale.lines].sort((a, b) => {
      if (a.id === lastTouchedId) return -1;
      if (b.id === lastTouchedId) return 1;
      return b.id - a.id;
    });

    return sortedLines.map(line => ({
      cartId: line.id,
      id: line.productId,
      name: line.product?.name || 'Product',
      price: Number(line.unitPrice),
      qty: Number(line.qty),
      variantId: line.variantId,
      variantName: line.variant?.variantName || ''
    }));
  }, [activeSale, lastTouchedId]);

  const totals = useMemo(() => {
    if (!activeSale) return { subtotal: 0, tax: 0, discount: 0, total: 0 };
    return {
      subtotal: Number(activeSale.subtotal),
      tax: Number(activeSale.tax),
      discount: Number(activeSale.discount),
      total: Number(activeSale.total)
    };
  }, [activeSale]);

  useEffect(() => {
    if (outletId) {
        fetchTills(outletId);
    }
  }, [outletId, fetchTills]);

  useEffect(() => {
    fetchProducts();

    const handleGlobalKeyDown = (e) => {
      if (e.key === 'Enter') {
        if (scannerBuffer.current.length > 2) {
          lookupBarcode(scannerBuffer.current);
        }
        scannerBuffer.current = '';
        return;
      }
      const isInput = e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA';
      if (isInput && e.target !== searchInputRef.current) return;
      if (e.key.length === 1 && /[a-zA-Z0-9]/.test(e.key)) {
        scannerBuffer.current += e.key;
        setTimeout(() => { scannerBuffer.current = ''; }, 5000);
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [token, outletId]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const url = outletId
        ? `http://localhost:3000/api/products?outletId=${outletId}`
        : 'http://localhost:3000/api/products';
      const res = await fetch(url, { headers: { 'Authorization': `Bearer ${token}` } });
      const data = await res.json();
      if (data.success) setProducts(data.data);
    } catch (err) {
      toast.error("Network error fetching inventory");
    }
    setLoading(false);
  };

  const lookupBarcode = async (barcode) => {
    if (!activeSession) {
      toast.error("Please open till first");
      return;
    }
    await addToCart({ barcode, qty: 1 });
    toast.success(`Scanned: ${barcode}`);
  };

  const filteredProducts = useMemo(() => {
    let result = products;

    // Category filter
    if (activeCategory !== 'all') {
      result = result.filter(p => {
        const cat = p.category?.name?.toLowerCase() || 'others product';
        return cat === activeCategory;
      });
    }

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(p =>
        p.name.toLowerCase().includes(query) ||
        p.sku.toLowerCase().includes(query) ||
        p.barcodes?.some(b => b.barcode && b.barcode.toLowerCase().includes(query))
      );
    }

    return result;
  }, [searchQuery, products, activeCategory]);

  const handleAddToCart = async (product) => {
    if (!activeSession) {
      toast.error("Please open till first");
      return;
    }
    await addToCart({
      productId: product.id,
      variantId: product.selectedVariant?.id || null,
      qty: 1
    });
  };

  const handleUpdateQty = async (cartId, newQty) => {
    await updateQty(cartId, newQty);
  };

  const handleRemove = async (cartId) => {
    await updateQty(cartId, 0);
  };

  const handleReset = () => {
    if (window.confirm("Are you sure you want to clear the basket?")) {
      resetSale();
    }
  };

  const handleCheckout = (method) => {
    if (cart.length === 0) return;
    
    // Always open the new modern split-payment modal
    setInitialPaymentMethod(method === 'split' ? 'card' : method);
    setIsCheckoutOpen(true);
  };

  const onCompleteSale = async (payments) => {
    const result = await completeSale(payments);
    if (result.success) {
      setCompletedSaleData(result.data);
      setIsCheckoutOpen(false);
      setIsReceiptOpen(true);
    }
  };

  const closeReceiptAndNewSale = () => {
    setIsReceiptOpen(false);
    setCompletedSaleData(null);
    setIsCatalogOpen(true);
    setTimeout(() => {
      if (searchInputRef.current) searchInputRef.current.focus();
    }, 100);
  };

  useEffect(() => {
    if (isCatalogOpen && searchInputRef.current) {
      setTimeout(() => {
        searchInputRef.current.focus();
      }, 350); // Delay to match drawer transition (300ms)
    }
  }, [isCatalogOpen]);

  return (
    <div className="h-[100dvh] w-screen flex flex-col bg-bg-canvas overflow-hidden font-sans">
      {/* ─── Global Header ─── */}
      <POSHeader 
        onSetCustomer={() => toast.info("Customer Selection - Coming Soon")}
      />

      {/* ─── Main Terminal Layout ─── */}
      <div className="pos-container flex-1 flex gap-6 px-6 pt-4 pb-4 overflow-hidden relative">

        {/* Global Loading Overlay */}
        {posLoading && (
          <div className="absolute top-6 left-1/2 -translate-x-1/2 z-[60] flex items-center gap-3 bg-brand-primary text-white px-6 py-3 rounded-2xl shadow-2xl shadow-brand-primary/20 animate-in slide-in-from-top-4">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span className="text-[12px] font-black uppercase tracking-widest">Processing Transaction</span>
          </div>
        )}

        {/* ═══ LEFT: Product Catalog (60%) ═══ */}
        <div className={`product-panel flex-1 flex flex-col bg-white rounded-t-[32px] border-t border-x border-slate-200 overflow-hidden min-w-0 
          ${isCatalogOpen ? 'drawer-open' : 'drawer-closed'} transition-all duration-300 ease-in-out shadow-[0_-4px_20px_-10px_rgba(0,0,0,0.05)]`}>
          
          {/* Search Above Products - Research-Backed Position */}
          <SearchBar onSearch={setSearchQuery} searchInputRef={searchInputRef} />

          {/* Category Tabs Integration */}
          <CategoryTabs 
            categories={categories}
            activeCategory={activeCategory}
            onSelectCategory={setActiveCategory}
          />

          <div className="flex-1 overflow-y-auto px-10 pt-8 pb-12 no-scrollbar bg-slate-50/30">
            {loading ? (
              <div className="h-full flex flex-col items-center justify-center gap-6 text-slate-300">
                <Loader2 className="w-16 h-16 animate-spin text-brand-primary" strokeWidth={1} />
                <span className="font-black text-sm tracking-[0.3em] uppercase text-slate-400">Syncing Inventory</span>
              </div>
            ) : filteredProducts.length > 0 ? (
              <div className="product-grid grid grid-cols-2 md:grid-cols-3 xl:grid-cols-3 gap-6">
                {filteredProducts.map(product => (
                  <ProductCard key={product.id} product={product} onAdd={handleAddToCart} />
                ))}
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-300 gap-6 opacity-40">
                <Search className="w-20 h-20" strokeWidth={1} />
                <span className="font-black text-sm tracking-[0.3em] uppercase">No matching products</span>
              </div>
            )}
          </div>
        </div>

        {/* ═══ RIGHT: Checkout Sidebar (40%) ═══ */}
        <div className={`transaction-panel flex-shrink-0 bg-white flex flex-col rounded-t-[32px] border-t border-x border-slate-200 overflow-hidden transition-all duration-300 shadow-[0_-4px_30px_-10px_rgba(0,0,0,0.08)]
          ${isCatalogOpen ? 'xl:w-[42%] hidden xl:flex' : 'w-full xl:w-[42%]'}`}>

          {/* Panel Header */}
          <div className="px-8 pt-4 pb-4 flex items-center justify-between flex-shrink-0 relative">
            <div className="flex items-center gap-3">
               <h2 className="text-xl font-black text-brand-navy tracking-tight">Active Basket</h2>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="relative">
                {activeSale?.lines?.length > 0 ? (
                  <button
                    onClick={holdSale}
                    className="flex items-center gap-2 px-5 py-2.5 bg-brand-secondary text-black rounded-xl text-xs font-black uppercase tracking-widest shadow-lg shadow-brand-secondary/20 active:scale-95 transition-all"
                  >
                    <Pause className="w-4 h-4" />
                    Hold
                  </button>
                ) : (
                  <button
                    onClick={() => setIsHeldBillsOpen(!isHeldBillsOpen)}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all
                      ${suspendedSales?.length > 0 
                        ? 'bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 active:scale-95 shadow-sm' 
                        : 'bg-slate-100 text-slate-400 opacity-50 cursor-not-allowed'}`}
                    disabled={!suspendedSales?.length}
                  >
                    {isHeldBillsOpen ? <X className="w-4 h-4" /> : <ListOrdered className="w-4 h-4" />}
                    Held {suspendedSales?.length ? `(${suspendedSales.length})` : ''}
                  </button>
                )}

                {/* Inline Held Bills Dropdown - Research-Backed Compact View */}
                {isHeldBillsOpen && !activeSale?.lines?.length && suspendedSales?.length > 0 && (
                  <div className="absolute right-0 top-full mt-3 w-80 bg-white rounded-[24px] shadow-[0_20px_50px_-12px_rgba(0,0,0,0.15)] border border-slate-100 z-[70] overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="p-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between font-black text-[10px] uppercase tracking-[0.2em] text-slate-400">
                      <span>Held Transactions</span>
                    </div>
                    <div className="max-h-[350px] overflow-y-auto no-scrollbar py-2">
                       {suspendedSales.map((sale) => (
                         <div 
                           key={sale.id}
                           onClick={() => {
                             resumeSale(sale.id);
                             setIsHeldBillsOpen(false);
                           }}
                           className="px-4 py-3 hover:bg-slate-50 cursor-pointer transition-colors flex items-center justify-between border-b last:border-0 border-slate-100 group"
                         >
                            <div className="flex flex-col">
                               <span className="text-sm font-black text-brand-navy uppercase truncate w-32">{sale.saleRef || `#${sale.id}`}</span>
                               <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                 {new Date(sale.updatedAt || sale.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {sale.lines?.length || 0} Items
                               </span>
                            </div>
                            <div className="text-right">
                               <p className="text-sm font-black text-brand-primary tabular-nums">£{Number(sale.total).toFixed(2)}</p>
                            </div>
                         </div>
                       ))}
                    </div>
                  </div>
                )}
              </div>

              <button
                onClick={handleReset}
                disabled={!activeSale}
                className="flex items-center justify-center w-11 h-11 bg-slate-50 text-brand-error border border-slate-200 rounded-xl hover:bg-brand-error hover:text-white transition-all disabled:opacity-30 active:scale-95"
                title="Reset Order"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="px-8 pb-4">
             <div className="h-px bg-slate-100 w-full" />
          </div>

          {/* Basket Content Area */}
          <div className="flex-1 overflow-y-auto no-scrollbar py-2">
            {!activeSession ? (
              /* ─── No Active Session State ─── */
              <div className="h-full flex flex-col items-center justify-center text-center px-12 gap-8 animate-in fade-in zoom-in duration-500">
                <div className="w-24 h-24 rounded-[40px] bg-slate-50 border-2 border-slate-100 flex items-center justify-center">
                   <Monitor className="w-10 h-10 text-slate-200" />
                </div>
                <div className="space-y-3">
                   <h3 className="text-2xl font-black text-brand-navy uppercase tracking-tight">Post Locked</h3>
                   <p className="text-sm font-bold text-slate-400 uppercase tracking-widest leading-relaxed">
                     Open your register session to start processing transactions
                   </p>
                </div>
                <button 
                  onClick={() => setIsSessionOpen(true)}
                  className="w-full py-6 bg-brand-primary text-white rounded-[24px] font-black text-sm uppercase tracking-[0.2em] shadow-2xl shadow-brand-primary/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-4"
                >
                  <Play className="w-5 h-5" />
                  Initialize Session
                </button>
              </div>
            ) : cart.length > 0 ? (
              <div className="space-y-1">
                {cart.map(item => (
                  <CartItem
                    key={item.cartId}
                    item={item}
                    onUpdateQty={handleUpdateQty}
                    onRemove={handleRemove}
                    isProcessing={item.cartId === lastTouchedId && posLoading}
                  />
                ))}
              </div>
            ) : (
              /* ─── Empty Basket State ─── */
              <div className="h-full flex flex-col items-center justify-center text-slate-300 gap-6 opacity-30 animate-in fade-in duration-700">
                <div className="w-24 h-24 rounded-[40px] bg-slate-50 border-2 border-slate-100 flex items-center justify-center">
                  <RotateCcw className="w-10 h-10 text-slate-200" />
                </div>
                <span className="font-black text-xs tracking-[0.3em] uppercase text-slate-400">Awaiting Items...</span>
              </div>
            )}
          </div>

          {/* Checkout Footer */}
          <div className="flex-shrink-0 bg-slate-50/50 border-t border-slate-100">
            <CartSummary
              subtotal={totals.subtotal}
              tax={totals.tax}
              discount={totals.discount}
              total={totals.total}
              onCheckout={handleCheckout}
            />
          </div>
        </div>
      </div>

      {/* Modals */}
      <SessionModal 
        isOpen={isSessionOpen}
        onClose={() => setIsSessionOpen(false)}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        total={totals.total}
        onComplete={onCompleteSale}
        loading={posLoading}
        initialMethod={initialPaymentMethod}
      />

      <ReceiptModal
        isOpen={isReceiptOpen}
        onClose={closeReceiptAndNewSale}
        saleData={completedSaleData}
      />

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
