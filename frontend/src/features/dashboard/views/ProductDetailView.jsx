import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  Save, 
  Trash2, 
  Plus, 
  Info, 
  DollarSign, 
  Layers, 
  Barcode as BarcodeIcon,
  CheckCircle2,
  Loader2,
  X,
  Smartphone,
  Monitor,
  Package
} from 'lucide-react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import DashboardLayout from '../../../layouts/DashboardLayout';
import { useAuth } from '../../auth/context/AuthContext';
import { useToast } from '../../../shared/context/ToastContext';

export default function ProductDetailView() {
  const toast = useToast();
  const { id } = useParams();
  const navigate = useNavigate();
  const { token, user: currentUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [product, setProduct] = useState(null);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    fetchProduct();
    fetchCategories();
  }, [id]);

  const fetchProduct = async () => {
    setLoading(true);
    try {
      const res = await fetch(`http://localhost:3000/api/products/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const resData = await res.json();
      if (resData.success) {
        setProduct(resData.data);
      }
    } catch (err) {
      console.error("Failed to fetch product", err);
    }
    setLoading(false);
  };

  const fetchCategories = async () => {
    try {
      const res = await fetch('http://localhost:3000/api/products/categories', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setCategories(data.data);
      }
    } catch (err) {
      console.error("Failed to fetch categories", err);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`http://localhost:3000/api/products/${id}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify(product)
      });
      const resData = await res.json();
      if (resData.success) {
        toast.success("Product Master saved");
        navigate('/dashboard/products');
      } else {
        toast.error(resData.error?.message || "Save failed");
      }
    } catch (err) {
      console.error("Save failed", err);
    }
    setSaving(false);
  };

  if (loading) return (
    <DashboardLayout>
      <div className="py-20 flex flex-col items-center justify-center text-slate-400 gap-4">
        <Loader2 className="w-10 h-10 animate-spin text-brand-orange" />
        <p className="font-bold tracking-tight">Loading Product Details...</p>
      </div>
    </DashboardLayout>
  );

  if (!product) return (
    <DashboardLayout>
      <div className="py-20 text-center text-slate-400 font-bold">Product not found.</div>
    </DashboardLayout>
  );

  return (
    <DashboardLayout>
      <form onSubmit={handleSave} className="flex flex-col gap-6 max-w-6xl mx-auto">
        {/* Header toolbar */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/dashboard/products" className="p-2.5 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors shadow-sm">
              <ArrowLeft className="w-5 h-5 text-slate-500" />
            </Link>
            <div>
              <h2 className="text-2xl font-black text-brand-navy tracking-tight">{product.name}</h2>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Editing Product</span>
                <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                <span className="text-xs font-extrabold text-brand-blue uppercase tracking-widest">ID: {id}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button 
              type="button"
              className="px-4 lg:px-6 py-3 bg-white border-2 border-slate-100 text-slate-600 rounded-2xl font-black text-xs lg:text-sm hover:bg-slate-50 transition-all"
              onClick={() => navigate('/dashboard/products')}
            >
              Cancel
            </button>
            <button 
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 bg-brand-navy text-white px-4 lg:px-8 py-3 rounded-2xl font-black text-xs lg:text-sm shadow-xl shadow-brand-navy/20 hover:scale-105 transition-all disabled:opacity-50"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span className="hidden sm:inline">Save Changes</span>
              <span className="sm:hidden">Save</span>
            </button>
          </div>
        </div>

        {/* Bento Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Column - Core Info */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            {/* General Info Card */}
            <div className="bg-white p-6 lg:p-8 rounded-[32px] lg:rounded-[40px] border border-slate-100 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-blue-50 text-blue-500 rounded-2xl flex items-center justify-center shrink-0">
                  <Info className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-black text-brand-navy tracking-tight">General Information</h3>
              </div>
              
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Product Name</label>
                    <input 
                      type="text" 
                      className="w-full bg-slate-50 border-2 border-transparent focus:border-brand-blue/20 rounded-2xl py-3.5 px-5 text-sm font-bold focus:outline-none transition-all text-brand-navy"
                      value={product.name}
                      onChange={(e) => setProduct({...product, name: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">SKU Code</label>
                    <input 
                      type="text" 
                      className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-100 rounded-2xl py-3.5 px-5 text-sm font-bold focus:outline-none transition-all text-brand-navy"
                      value={product.sku}
                      onChange={(e) => setProduct({...product, sku: e.target.value})}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Description</label>
                  <textarea 
                    rows="4"
                    className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-100 rounded-2xl py-3.5 px-5 text-sm font-bold focus:outline-none transition-all text-brand-navy resize-none"
                    value={product.description || ''}
                    onChange={(e) => setProduct({...product, description: e.target.value})}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Category</label>
                    <select 
                      className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-100 rounded-2xl py-3.5 px-5 text-sm font-bold focus:outline-none transition-all text-brand-navy appearance-none"
                      value={product.categoryId || ''}
                      onChange={(e) => setProduct({...product, categoryId: parseInt(e.target.value)})}
                    >
                      <option value="">Select Category</option>
                      {categories.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Status</label>
                    <div className="flex gap-2">
                      {['active', 'inactive'].map(s => (
                        <button 
                          key={s}
                          type="button"
                          className={`flex-1 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${
                            product.status === s 
                              ? 'bg-brand-navy text-white shadow-lg' 
                              : 'bg-slate-50 text-slate-400 border border-transparent border-slate-100 hover:bg-slate-100'
                          }`}
                          onClick={() => setProduct({...product, status: s})}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Variant Management Card */}
            <div className="bg-white p-6 lg:p-8 rounded-[32px] lg:rounded-[40px] border border-slate-100 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-purple-50 text-purple-500 rounded-2xl flex items-center justify-center shrink-0">
                    <Layers className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-black text-brand-navy tracking-tight">Variants (Size/Color)</h3>
                </div>
                <button 
                   type="button"
                   className="flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-xl font-black text-xs uppercase tracking-widest hover:scale-105 transition-all shadow-md"
                   onClick={() => {
                      const newVariants = [...(product.variants || []), { sku: `${product.sku}-VAR`, variantName: 'New Variant', retailPrice: product.retailPrice }];
                      setProduct({...product, variants: newVariants});
                   }}
                >
                  <Plus className="w-4 h-4" />
                  Add Variant
                </button>
              </div>

              <div className="space-y-4">
                {product.variants && product.variants.length > 0 ? product.variants.map((v, idx) => (
                  <div key={idx} className="p-5 rounded-3xl bg-slate-50/50 border border-slate-100 flex flex-col md:flex-row items-center gap-4 group">
                    <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Option Name</label>
                        <input 
                           type="text" 
                           className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm font-bold focus:outline-none"
                           value={v.variantName}
                           onChange={(e) => {
                              const updated = [...product.variants];
                              updated[idx].variantName = e.target.value;
                              setProduct({...product, variants: updated});
                           }}
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Variant SKU</label>
                        <input 
                           type="text" 
                           className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm font-bold focus:outline-none"
                           value={v.sku}
                           onChange={(e) => {
                              const updated = [...product.variants];
                              updated[idx].sku = e.target.value;
                              setProduct({...product, variants: updated});
                           }}
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Price Adjust ($)</label>
                        <input 
                           type="number" 
                           className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm font-bold focus:outline-none"
                           value={v.retailPrice || ''}
                           onChange={(e) => {
                              const updated = [...product.variants];
                              updated[idx].retailPrice = e.target.value;
                              setProduct({...product, variants: updated});
                           }}
                        />
                      </div>
                    </div>
                    <button 
                       type="button" 
                       className="p-3 text-slate-400 hover:text-red-500 transition-colors"
                       onClick={() => {
                          const updated = product.variants.filter((_, i) => i !== idx);
                          setProduct({...product, variants: updated});
                       }}
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                )) : (
                   <div className="py-10 text-center border-2 border-dashed border-slate-100 rounded-3xl">
                      <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">No variants defined for this product.</p>
                   </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column - Pricing & Barcodes */}
          <div className="flex flex-col gap-6">
            
            {/* Pricing Card */}
            <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-emerald-50 text-emerald-500 rounded-2xl flex items-center justify-center">
                  <DollarSign className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-black text-brand-navy tracking-tight">Pricing</h3>
              </div>
              
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Base Retail Price</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 font-black text-slate-400">$</span>
                    <input 
                      type="number" 
                      step="0.01"
                      className="w-full bg-slate-50 border-2 border-transparent focus:border-emerald-100 rounded-2xl py-3.5 pl-8 pr-5 text-sm font-bold focus:outline-none transition-all text-brand-navy"
                      value={product.retailPrice}
                      onChange={(e) => setProduct({...product, retailPrice: e.target.value})}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Cost Price (COGS)</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 font-black text-slate-400">$</span>
                    <input 
                      type="number" 
                      step="0.01"
                      className="w-full bg-slate-50 border-2 border-transparent focus:border-emerald-100 rounded-2xl py-3.5 pl-8 pr-5 text-sm font-bold focus:outline-none transition-all text-brand-navy"
                      value={product.costPrice}
                      onChange={(e) => setProduct({...product, costPrice: e.target.value})}
                    />
                  </div>
                </div>
                <div className="pt-4 border-t border-slate-50">
                   <div className="flex justify-between items-center bg-emerald-50/50 p-4 rounded-2xl">
                      <span className="text-xs font-bold text-emerald-600 uppercase tracking-widest">Gross Margin</span>
                      <span className="text-lg font-black text-emerald-600">
                        {product.retailPrice > 0 ? 
                          Math.round(((product.retailPrice - product.costPrice) / product.retailPrice) * 100) : 0}%
                      </span>
                   </div>
                </div>
              </div>
            </div>

            {/* Barcodes Card */}
            <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-amber-50 text-amber-500 rounded-2xl flex items-center justify-center">
                  <BarcodeIcon className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-black text-brand-navy tracking-tight">Barcodes</h3>
              </div>
              
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Master Barcode</label>
                  <input 
                    type="text" 
                    placeholder="Scan or enter barcode"
                    className="w-full bg-slate-50 border-2 border-transparent focus:border-amber-100 rounded-2xl py-3.5 px-5 text-sm font-bold focus:outline-none transition-all text-brand-navy"
                    value={product.barcodes?.[0]?.barcode || ''}
                    onChange={(e) => {
                       const newBarcodes = [...(product.barcodes || [])];
                       if (newBarcodes[0]) {
                          newBarcodes[0].barcode = e.target.value;
                       } else {
                          newBarcodes.push({ barcode: e.target.value });
                       }
                       setProduct({...product, barcodes: newBarcodes});
                    }}
                  />
                </div>
                
                <p className="text-[11px] font-bold text-slate-400 italic px-1">
                  Changing the master barcode will immediately update scanning capability across all tills.
                </p>
                
                <div className="bg-amber-50 p-4 rounded-2xl flex items-start gap-3 mt-4">
                   <CheckCircle2 className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                   <div className="text-[12px] font-bold text-amber-700 leading-relaxed uppercase tracking-tight">
                     Syncing with 4 POS Terminals globally.
                   </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </form>
    </DashboardLayout>
  );
}
