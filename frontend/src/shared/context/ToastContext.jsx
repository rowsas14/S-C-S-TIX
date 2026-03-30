import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';

const ToastContext = createContext(null);

export const useToast = () => {
    const context = useContext(ToastContext);
    if (!context) throw new Error("useToast must be used within ToastProvider");
    return context;
};

export const ToastProvider = ({ children }) => {
    const [toasts, setToasts] = useState([]);

    const removeToast = useCallback((id) => {
        setToasts((prev) => prev.filter(t => t.id !== id));
    }, []);

    const addToast = useCallback((message, type = 'success') => {
        const id = Math.random().toString(36).substring(2, 9);
        setToasts((prev) => [...prev, { id, message, type }]);
        
        // Auto-dismiss after 3s
        setTimeout(() => removeToast(id), 3000);
    }, [removeToast]);

    const contextValue = useMemo(() => ({
        success: (msg) => addToast(msg, 'success'),
        error: (msg) => addToast(msg, 'error')
    }), [addToast]);

    return (
        <ToastContext.Provider value={contextValue}>
            {children}
            <ToastContainer toasts={toasts} onRemove={removeToast} />
        </ToastContext.Provider>
    );
};

const ToastContainer = ({ toasts, onRemove }) => {
    return (
        <div className="fixed bottom-8 right-8 z-[9999] flex flex-col gap-3 pointer-events-none w-full max-w-[380px]">
            {toasts.map((toast) => (
                <ToastItem 
                    key={toast.id} 
                    toast={toast} 
                    onRemove={() => onRemove(toast.id)} 
                />
            ))}
        </div>
    );
};

const ToastItem = ({ toast, onRemove }) => {
    const isSuccess = toast.type === 'success';

    return (
        <div className={`
            pointer-events-auto flex items-center justify-between gap-4 p-5 rounded-[24px] 
            animate-in slide-in-from-right-4 fade-in duration-300 shadow-2xl border 
            ${isSuccess 
                ? 'bg-white border-emerald-50 text-brand-navy shadow-emerald-500/10' 
                : 'bg-white border-red-50 text-red-600 shadow-red-500/10'
            }
        `}>
            <div className="flex items-center gap-3.5">
                <div className={`p-2 rounded-xl flex items-center justify-center ${
                    isSuccess ? 'bg-emerald-50 text-emerald-500' : 'bg-red-50 text-red-500'
                }`}>
                    {isSuccess ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                </div>
                <div className="flex flex-col">
                    <p className="text-xs font-black uppercase tracking-widest text-slate-400 mb-0.5">
                        {isSuccess ? 'Success' : 'Error Alert'}
                    </p>
                    <p className="text-[13px] font-black tracking-tight">{toast.message}</p>
                </div>
            </div>
            <button 
                onClick={onRemove}
                className="p-1 px-2.5 hover:bg-slate-50 rounded-xl text-slate-300 hover:text-slate-500 transition-all font-black text-xs"
            >
                <X className="w-4 h-4" />
            </button>
        </div>
    );
};
