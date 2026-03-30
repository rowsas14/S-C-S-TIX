import React, { useState, useEffect } from 'react';
import { 
  X, 
  Plus, 
  Trash2, 
  Info, 
  DollarSign, 
  Layers, 
  Barcode, 
  PlusCircle,
  AlertCircle,
  Save,
  Sparkles,
  Image as ImageIcon
} from 'lucide-react';

export const ProductModal = ({ open, data, onClose, onSave, categories }) => {
  const [activeTab, setActiveTab] = useState('general');
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    shortDescription: '',
    description: '',
    categoryId: '',
    retailPrice: 0,
    costPrice: 0,
    taxRate: 0,
    imageUrl: '',
    isLimited: false,
    barcode: '',
    variants: []
  });



  useEffect(() => {
    if (data) {
      setFormData({
        ...data,
        categoryId: data.categoryId || '',
        retailPrice: data.retailPrice ?? 0,
        costPrice: data.costPrice ?? 0,
        taxRate: data.taxRate ?? 0,
        barcode: data.barcodes?.[0]?.barcode || '',
        variants: data.variants?.map(v => ({
            ...v,
            retailPrice: v.retailPrice ?? 0,
            barcode: v.barcodes?.[0]?.barcode || ''
        })) || []
      });
    } else {
      setFormData({
        name: '',
        sku: '',
        shortDescription: '',
        description: '',
        categoryId: '',
        retailPrice: 0,
        costPrice: 0,
        taxRate: 0,
        imageUrl: '',
        isLimited: false,
        barcode: '',
        variants: []
      });
    }
    setActiveTab('general');
  }, [data, open]);

  const generateBarcode = () => {
    // Generate a 12-digit random numeric barcode (common for EAN-13/UPC)
    return Math.floor(100000000000 + Math.random() * 900000000000).toString();
  };

  const handleAutoGenerateRootBarcode = () => {
    const code = generateBarcode();
    setFormData(prev => ({ ...prev, barcode: code }));
  };

  const handleAutoGenerateVariantBarcode = (idx) => {
    const code = generateBarcode();
    const updated = [...formData.variants];
    updated[idx].barcode = code;
    setFormData({...formData, variants: updated});
  };

  if (!open) return null;

  const handleAddVariant = () => {
    setFormData(prev => ({
      ...prev,
      variants: [...prev.variants, { 
        sku: `${prev.sku}-${prev.variants.length + 1}`, 
        variantName: '', 
        retailPrice: 0, 
        isLimited: false,
        barcode: ''
      }]
    }));
  };

  const handleRemoveVariant = (index) => {
    setFormData(prev => ({
      ...prev,
      variants: prev.variants.filter((_, i) => i !== index)
    }));
  };

  const handleVariantChange = (index, field, value) => {
    const updated = [...formData.variants];
    updated[index] = { ...updated[index], [field]: value };
    setFormData({ ...formData, variants: updated });
  };



  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Build a clean payload with ONLY the fields the backend schema expects.
    // This strips Prisma relation objects (category, vatRate, inventory, etc.)
    // that cause Zod validation failures.
    const payload = {
      sku: formData.sku,
      name: formData.name,
      shortDescription: formData.shortDescription || '',
      description: formData.description || '',
      categoryId: formData.categoryId === '' || isNaN(formData.categoryId) ? null : Number(formData.categoryId),
      retailPrice: Number(formData.retailPrice || 0),
      costPrice: Number(formData.costPrice || 0),
      taxRate: Number(formData.taxRate || 0),
      imageUrl: formData.imageUrl || '',
      hasSerial: formData.hasSerial || false,
      isLimited: formData.isLimited || false,
      barcode: formData.barcode || null,
      vatRateId: formData.vatRateId || null,
      variants: (formData.variants || []).map(v => ({
        ...(v.id ? { id: v.id } : {}),
        sku: v.sku,
        variantName: v.variantName || '',
        retailPrice: v.retailPrice === '' || v.retailPrice === null || v.retailPrice === undefined ? null : Number(v.retailPrice),
        isLimited: v.isLimited || false,
        imageUrl: v.imageUrl || '',
        barcode: v.barcode || null,
      })),
    };

    console.log('=== PRODUCT SAVE PAYLOAD ===', JSON.stringify(payload, null, 2));
    onSave(payload);
  };

  const tabs = [
    { id: 'general', label: 'Basic Info', icon: Info },
    { id: 'pricing', label: 'Pricing & Tax', icon: DollarSign },
    { id: 'variants', label: 'Variants', icon: Layers },
  ];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-brand-navy/60 backdrop-blur-sm" onClick={onClose}></div>
      
      <div className="relative bg-white w-full max-w-4xl max-h-[90vh] rounded-[40px] shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in duration-300">
        
        {/* Modal Header */}
        <div className="px-10 py-8 border-b border-slate-100 flex items-center justify-between bg-white sticky top-0 z-10">
          <div>
            <h3 className="text-2xl font-black text-brand-navy tracking-tight">
              {data ? 'Edit Product' : 'Initialize New Product'}
            </h3>
            <p className="text-slate-400 font-bold uppercase text-[10px] tracking-widest mt-1 flex items-center gap-2">
               <PlusCircle className="w-3 h-3 text-brand-orange" />
               Inventory Master Lifecycle Registry
            </p>
          </div>
          <button onClick={onClose} className="p-3 hover:bg-slate-50 rounded-2xl transition-all text-slate-400 hover:text-brand-navy">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Custom Tabs */}
        <div className="flex px-10 border-b border-slate-100 bg-slate-50/30">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-3 px-8 py-5 text-sm font-black uppercase tracking-widest transition-all border-b-4 ${
                activeTab === tab.id 
                  ? 'border-brand-orange text-brand-navy' 
                  : 'border-transparent text-slate-400 hover:text-slate-600'
              }`}
            >
              <tab.icon className={`w-4 h-4 ${activeTab === tab.id ? 'text-brand-orange' : ''}`} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto no-scrollbar">
          <div className="p-10">
            
            {activeTab === 'general' && (
              <div className="space-y-8 animate-in slide-in-from-left-4 duration-300">
                <div className="grid grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Product Name</label>
                    <input 
                      required
                      type="text" 
                      className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-6 py-4 text-sm font-bold focus:border-brand-orange/30 outline-none transition-all"
                      placeholder="e.g. Nike Air Max 270"
                      value={formData.name || ''}
                      onChange={e => setFormData({...formData, name: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Master SKU</label>
                    <input 
                      required
                      type="text" 
                      className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-6 py-4 text-sm font-bold focus:border-brand-orange/30 outline-none transition-all"
                      placeholder="e.g. NIKE-AM270-BLK"
                      value={formData.sku || ''}
                      onChange={e => setFormData({...formData, sku: e.target.value})}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Primary Category</label>
                    <select 
                      className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-6 py-4 text-sm font-bold focus:border-brand-orange/30 outline-none transition-all appearance-none"
                      value={formData.categoryId}
                      onChange={e => setFormData({...formData, categoryId: parseInt(e.target.value)})}
                    >
                      <option value="">Select Category</option>
                      {categories.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Visual Asset URL</label>
                    <div className="flex gap-4">
                      <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center flex-shrink-0 border-2 border-slate-50 overflow-hidden">
                        {formData.imageUrl ? <img src={formData.imageUrl} className="w-full h-full object-cover" /> : <ImageIcon className="w-6 h-6 text-slate-300" />}
                      </div>
                      <input 
                        type="text" 
                        className="flex-1 bg-slate-50 border-2 border-slate-100 rounded-2xl px-6 py-4 text-sm font-bold focus:border-brand-orange/30 outline-none transition-all"
                        placeholder="https://..."
                        value={formData.imageUrl || ''}
                        onChange={e => setFormData({...formData, imageUrl: e.target.value})}
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Short Product Teaser</label>
                  <input 
                    type="text" 
                    className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-6 py-4 text-sm font-bold focus:border-brand-orange/30 outline-none transition-all"
                    placeholder="Brief highlight for catalogs..."
                    value={formData.shortDescription || ''}
                    onChange={e => setFormData({...formData, shortDescription: e.target.value})}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Technical Description</label>
                  <textarea 
                    rows="4"
                    className="w-full bg-slate-50 border-2 border-slate-100 rounded-3xl px-6 py-5 text-sm font-bold focus:border-brand-orange/30 outline-none transition-all resize-none"
                    placeholder="Describe product features, materials, and care instructions..."
                    value={formData.description || ''}
                    onChange={e => setFormData({...formData, description: e.target.value})}
                  ></textarea>
                </div>

                {/* Master Barcode Section */}
                <div className="space-y-6 pt-6 border-t border-slate-100">
                  <div>
                    <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Master Product Barcode</h4>
                    <p className="text-[10px] font-bold text-slate-300 mt-0.5 ml-1 italic">One barcode per product. Scan or auto-generate.</p>
                  </div>
                  
                  <div className="relative group/barcode">
                    <input 
                      type="text" 
                      className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-6 py-4 text-sm font-black tracking-widest font-mono focus:border-brand-orange/30 outline-none transition-all"
                      placeholder="Scan or type barcode..."
                      value={formData.barcode || ''}
                      onChange={e => setFormData({...formData, barcode: e.target.value.trim()})}
                    />
                    <button 
                      type="button" 
                      onClick={handleAutoGenerateRootBarcode}
                      title="Auto-generate"
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 bg-white text-slate-400 hover:text-brand-orange hover:bg-brand-orange/5 rounded-xl transition-all border border-slate-100"
                    >
                      <Sparkles className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'pricing' && (
              <div className="space-y-10 animate-in slide-in-from-right-4 duration-300">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <div className="space-y-3">
                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Retail Unit Price</label>
                    <div className="relative group">
                      <DollarSign className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-brand-orange transition-colors" />
                      <input 
                        required
                        type="number" 
                        step="0.01"
                        className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl pl-16 pr-6 py-5 text-lg font-black text-brand-navy focus:border-brand-orange/30 outline-none transition-all"
                        value={formData.retailPrice ?? 0}
                        onChange={e => setFormData({...formData, retailPrice: parseFloat(e.target.value) || 0})}
                      />
                    </div>
                  </div>
                  <div className="space-y-3">
                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Landed Cost Price</label>
                    <div className="relative group">
                      <DollarSign className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
                      <input 
                        type="number" 
                        step="0.01"
                        className="w-full bg-white border-2 border-slate-100 rounded-2xl pl-16 pr-6 py-5 text-lg font-bold text-slate-500 focus:border-slate-300 outline-none transition-all"
                        value={formData.costPrice ?? 0}
                        onChange={e => setFormData({...formData, costPrice: parseFloat(e.target.value) || 0})}
                      />
                    </div>
                  </div>
                  <div className="space-y-3">
                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">VAT / Tax Rate (%)</label>
                    <div className="relative">
                      <input 
                        type="number" 
                        className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-6 py-5 text-lg font-black text-brand-navy focus:border-brand-orange/30 outline-none transition-all"
                        placeholder="20"
                        value={formData.taxRate ?? 0}
                        onChange={e => setFormData({...formData, taxRate: parseFloat(e.target.value) || 0})}
                      />
                      <span className="absolute right-6 top-1/2 -translate-y-1/2 font-black text-slate-300">%</span>
                    </div>
                  </div>
                </div>

                <div className="p-8 rounded-[32px] bg-brand-navy/[0.02] border border-brand-navy/5">
                  <div className="flex items-start gap-4 text-emerald-600">
                    <AlertCircle className="w-6 h-6 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-black text-sm uppercase tracking-wide">Profit Margin Calculation</p>
                      <p className="text-xs font-bold text-slate-500 mt-1">
                        Based on current values, you have a <strong>{((formData.retailPrice - formData.costPrice) / (formData.retailPrice || 1) * 100).toFixed(1)}%</strong> gross margin per unit.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'variants' && (
              <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-300">
                <div className="flex items-center justify-between mb-2">
                   <div>
                      <h4 className="text-sm font-black text-brand-navy uppercase tracking-widest">Product Variants</h4>
                      <p className="text-xs font-bold text-slate-400 mt-1">Manage sizes, colors, and styles for this product entry.</p>
                   </div>
                   <button 
                     type="button" 
                     onClick={handleAddVariant}
                     className="bg-brand-navy text-white px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all active:scale-95 flex items-center gap-2"
                   >
                     <Plus className="w-4 h-4" />
                     New Variant
                   </button>
                </div>

                <div className="space-y-4">
                  {formData.variants.map((variant, idx) => (
                    <div key={idx} className="bg-slate-50/50 border border-slate-100 rounded-[28px] p-6 hover:border-brand-orange/20 transition-all group">
                       <div className="grid grid-cols-12 gap-6 items-center">
                          <div className="col-span-3 space-y-2">
                             <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Variant Name</label>
                             <input 
                               type="text" 
                               className="w-full bg-white border border-slate-100 rounded-xl px-4 py-3 text-xs font-bold focus:border-brand-orange/30 outline-none"
                               placeholder="e.g. XL - Black"
                               value={variant.variantName}
                               onChange={e => handleVariantChange(idx, 'variantName', e.target.value)}
                             />
                          </div>
                          <div className="col-span-3 space-y-2">
                             <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Variant SKU</label>
                             <input 
                               type="text" 
                               className="w-full bg-white border border-slate-100 rounded-xl px-4 py-3 text-xs font-bold focus:border-brand-orange/30 outline-none"
                               value={variant.sku}
                               onChange={e => handleVariantChange(idx, 'sku', e.target.value)}
                             />
                          </div>
                          <div className="col-span-3 space-y-2">
                             <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Override Price (Opt)</label>
                             <div className="relative">
                                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-300" />
                                <input 
                                  type="number" 
                                  className="w-full bg-white border border-slate-100 rounded-xl pl-8 pr-4 py-3 text-xs font-bold focus:border-brand-orange/30 outline-none"
                                  placeholder="Use Master"
                                  value={variant.retailPrice ?? 0}
                                  onChange={e => handleVariantChange(idx, 'retailPrice', e.target.value ? parseFloat(e.target.value) : 0)}
                                />
                             </div>
                          </div>
                          <div className="col-span-2 flex items-center justify-center pt-6">
                             <label className="flex items-center gap-3 cursor-pointer">
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Limited</span>
                                <input 
                                  type="checkbox" 
                                  className="w-5 h-5 rounded-lg border-2 border-slate-200 text-brand-orange focus:ring-brand-orange transition-all"
                                  checked={variant.isLimited}
                                  onChange={e => handleVariantChange(idx, 'isLimited', e.target.checked)}
                                />
                             </label>
                          </div>
                           <div className="col-span-1 pt-6 text-right">
                              <button 
                                type="button" 
                                onClick={() => handleRemoveVariant(idx)}
                                className="p-3 text-slate-300 hover:text-red-500 transition-colors"
                              >
                                <Trash2 className="w-5 h-5" />
                              </button>
                           </div>
                        </div>

                        {/* Unified Variant Barcode Field */}
                        <div className="mt-6 pt-6 border-t border-slate-100/50">
                           <div className="grid grid-cols-12 gap-6 items-center">
                              <div className="col-span-12 space-y-2">
                                 <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                   <Barcode className="w-3.5 h-3.5 text-brand-orange" />
                                   Variant Barcode
                                 </label>
                                 <div className="relative group/barcode">
                                    <input 
                                      type="text"
                                      placeholder="Scan or type unique barcode..."
                                      className="w-full bg-white border-2 border-slate-100 rounded-2xl px-6 py-4 text-xs font-black tracking-widest font-mono focus:border-brand-orange/30 outline-none transition-all"
                                      value={variant.barcode || ''}
                                      onChange={e => handleVariantChange(idx, 'barcode', e.target.value.trim())}
                                    />
                                    <button 
                                      type="button"
                                      onClick={() => handleAutoGenerateVariantBarcode(idx)}
                                      className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 bg-slate-50 text-slate-400 hover:text-brand-orange hover:bg-brand-orange/5 rounded-xl transition-all border border-slate-100 group-hover/barcode:border-brand-orange/20"
                                      title="Auto-generate Barcode"
                                    >
                                      <Sparkles className="w-4 h-4" />
                                    </button>
                                 </div>
                              </div>
                           </div>
                        </div>
                     </div>
                  ))}

                  {formData.variants.length === 0 && (
                    <div className="py-16 flex flex-col items-center justify-center border-2 border-dashed border-slate-100 rounded-[32px] text-slate-300 gap-4">
                       <Layers className="w-12 h-12 opacity-20" />
                       <span className="text-xs font-black uppercase tracking-widest">No Variants Configured</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </form>

        {/* Modal Footer */}
        <div className="px-10 py-8 border-t border-slate-100 bg-white sticky bottom-0 z-10 flex items-center justify-between">
           <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                 <div className={`w-3 h-3 rounded-full ${formData.status === 'active' || !data ? 'bg-emerald-500' : 'bg-slate-300'}`}></div>
                 <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Live Status</span>
              </div>
           </div>
           
           <div className="flex items-center gap-4">
             <button onClick={onClose} className="px-8 py-4 rounded-2xl text-[11px] font-black uppercase tracking-widest text-slate-400 hover:text-brand-navy hover:bg-slate-50 transition-all">
                Discard Changes
             </button>
             <button 
               onClick={handleSubmit}
               className="bg-brand-orange text-white px-10 py-5 rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-brand-orange/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-3"
             >
                <Save className="w-5 h-5" />
                Commit to Registry
             </button>
           </div>
        </div>

      </div>
    </div>
  );
};
