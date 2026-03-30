import React, { useState, useEffect, useMemo, useRef } from 'react';
import { POSHeader, SearchBar } from '../components/NavComponents';
import { ProductCard } from '../components/ProductCard';
import { CartItem } from '../components/CartItem';
import { CartSummary } from '../components/CartSummary';
import { RotateCcw, ChevronLeft, Search, Loader2 } from 'lucide-react';
import { useAuth } from '../../../features/auth/context/AuthContext';
import { useToast } from '../../../shared/context/ToastContext';
import { usePOS } from '../context/POSContext';
import SessionModal from '../components/SessionModal';
import CheckoutModal from '../components/CheckoutModal';
import ReceiptModal from '../components/ReceiptModal';

import '../styles/tablet-768.css';

export default function POSView() {
  const { token, outletId } = useAuth();
  const { activeSession, activeSale, addToCart, updateQty, completeSale, resetSale, lastTouchedId, loading: posLoading } = usePOS();
  const toast = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isCatalogOpen, setIsCatalogOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);
  const [completedSaleData, setCompletedSaleData] = useState(null);
  const [initialPaymentMethod, setInitialPaymentMethod] = useState(null);

  const searchInputRef = useRef(null);
  const scannerBuffer = useRef('');

  // Map Backend Session lines to UI Cart format
  const cart = useMemo(() => {
    if (!activeSale || !activeSale.lines) return [];

    // Custom sort: lastTouchedId first, then ID descending
    const sortedLines = [...activeSale.lines].sort((a, b) => {
      if (a.id === lastTouchedId) return -1;
      if (b.id === lastTouchedId) return 1;
      return b.id - a.id;
    });

    return sortedLines.map(line => ({
      cartId: line.id, // Database Line ID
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
    await addToCart({ barcode, qty: 1 });
    toast.success(`Scanned: ${barcode}`);
  };

  const filteredProducts = useMemo(() => {
    if (!searchQuery) return products;
    const query = searchQuery.toLowerCase();
    return products.filter(p =>
      p.name.toLowerCase().includes(query) ||
      p.sku.toLowerCase().includes(query) ||
      p.barcodes?.some(b => b.barcode && b.barcode.toLowerCase().includes(query))
    );
  }, [searchQuery, products]);

  const handleAddToCart = async (product) => {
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
    
    if (method === 'card') {
      // Immediate completion for Card as requested
      onCompleteSale([{ method: 'card', amount: totals.total }]);
    } else {
      setInitialPaymentMethod(method);
      setIsCheckoutOpen(true);
    }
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
    setIsCatalogOpen(true); // Open catalog for next sale
    setTimeout(() => {
      if (searchInputRef.current) searchInputRef.current.focus();
    }, 100);
  };

  useEffect(() => {
    if (isCatalogOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isCatalogOpen]);

  if (!activeSession) {
    return <SessionModal />;
  }

  return (
    <div className="h-screen w-full flex flex-col bg-white overflow-hidden font-sans">
      <POSHeader onToggleCatalog={() => setIsCatalogOpen(true)} />

      <div className="pos-container flex-1 flex overflow-hidden bg-slate-50/30 xl:p-4 gap-4 relative">

        {/* Loading / Sync Indicator */}
        {posLoading && (
          <div className="absolute top-8 right-8 z-[60] flex items-center gap-2 bg-white/80 backdrop-blur px-4 py-2 rounded-full shadow-premium border border-brand-orange/20 animate-in fade-in slide-in-from-top-4">
            <Loader2 className="w-4 h-4 text-brand-orange animate-spin" />
            <span className="text-[10px] font-black uppercase tracking-widest text-brand-orange">Syncing Basket</span>
          </div>
        )}

        {/* Product Catalog Panel */}
        <div className={`product-panel flex-1 flex flex-col bg-white shadow-sm overflow-hidden min-w-0 xl:rounded-[40px] xl:border-2 border-brand-orange/30 
          ${isCatalogOpen ? 'drawer-open' : 'drawer-closed'} transition-all duration-300 ease-in-out`}>

          <div className="flex items-start justify-between pr-8 sticky top-0 bg-white z-50 transition-all duration-300">
            <SearchBar
              inputRef={searchInputRef}
              value={searchQuery}
              onChange={setSearchQuery}
            />
            <button
              onClick={() => setIsCatalogOpen(false)}
              className="xl:hidden mt-7 mr-4 flex-shrink-0 w-12 h-12 bg-[#FEF2F2] text-[#EF4444] rounded-full flex items-center justify-center hover:bg-red-100/80 transition-all border border-red-100/30 shadow-sm"
              title="Back"
            >
              <ChevronLeft className="w-8 h-8 pr-1" strokeWidth={2.5} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-6 pt-6 pb-20 no-scrollbar">
            {loading ? (
              <div className="h-full flex flex-col items-center justify-center gap-4 text-slate-300">
                <Loader2 className="w-12 h-12 animate-spin" strokeWidth={1} />
                <span className="font-bold text-sm tracking-[0.2em] uppercase">Loading Products</span>
              </div>
            ) : (
              <div className="product-grid grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredProducts.map(product => (
                  <ProductCard key={product.id} product={product} onAdd={handleAddToCart} />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Transaction Panel */}
        <div className={`transaction-panel flex-shrink-0 bg-white xl:rounded-[40px] flex flex-col shadow-premium xl:border-2 border-brand-orange/30 overflow-hidden transition-all duration-300
          ${isCatalogOpen ? 'xl:w-[30%] hidden xl:flex' : 'w-full xl:w-[30%]'}`}>

          <div className="xl:hidden p-6 pb-2">
            <div className="relative group cursor-pointer" onClick={() => setIsCatalogOpen(true)}>
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-slate-400 group-hover:text-brand-blue transition-colors" />
              <div className="w-full bg-slate-50 border-2 border-slate-100 rounded-[30px] py-6 pl-16 pr-6 text-lg font-bold text-slate-400 flex items-center shadow-inner group-hover:border-brand-blue/30 transition-all">
                Scan or search product
              </div>
            </div>
          </div>

          <div className="p-6 pb-4 flex items-center justify-between flex-shrink-0">
            <h2 className="text-xl font-extrabold text-brand-navy">Detail Transaction</h2>
            <button
              onClick={handleReset}
              disabled={!activeSale}
              className="p-3 bg-red-50 text-red-500 rounded-2xl hover:bg-red-100 transition-all flex items-center justify-center border border-red-100/50 disabled:opacity-30"
            >
              <RotateCcw className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 no-scrollbar">
            {cart.length > 0 ? (
              cart.map(item => (
                <div key={item.cartId} className="cart-item-wrapper mb-4">
                  <CartItem
                    item={item}
                    onUpdateQty={handleUpdateQty}
                    onRemove={handleRemove}
                    isProcessing={item.cartId === lastTouchedId && posLoading}
                  />
                </div>
              ))
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-300 gap-4 opacity-50">
                <div className="w-20 h-20 rounded-full bg-slate-100 flex items-center justify-center">
                  <RotateCcw className="w-8 h-8" />
                </div>
                <span className="font-bold text-sm tracking-widest uppercase">Cart is Empty</span>
              </div>
            )}
          </div>

          <div className="p-6 pt-2 bg-white flex-shrink-0">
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
    </div>
  );
}
