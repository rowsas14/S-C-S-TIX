import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  Loader2, 
  AlertCircle, 
  CheckCircle2,
  Terminal
} from 'lucide-react';
import { useToast } from '../../../shared/context/ToastContext';

export default function LoginView() {
  const toast = useToast();
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Redirect after login
  const from = location.state?.from?.pathname || "/dashboard";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const result = await login(email, password);
    
    if (result.success) {
      toast.success(`Welcome back, ${result.data.user.name}!`);
      
      // Select redirect path based on role
      let redirectPath = from;
      if (from === "/dashboard" && result.data.user.role === 'cashier') {
        redirectPath = "/pos";
      }
      
      setTimeout(() => navigate(redirectPath, { replace: true }), 500);
    } else {
      setError(result.error?.message || 'Invalid email or password');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex bg-slate-50 font-sans">
      
      {/* Left Decoration / Brand Panel */}
      <div className="hidden lg:flex w-1/2 bg-brand-navy relative overflow-hidden flex-col justify-between p-16">
        {/* Animated Background Orbs */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-brand-blue/20 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-brand-orange/10 rounded-full blur-[120px] translate-y-1/2 -translate-x-1/2"></div>
        
        <div className="relative z-10">
          <div className="mb-12 invisible"></div>
          
          <h1 className="text-6xl font-black text-white leading-tight tracking-tight">
            Elevate Your <br />
            <span className="text-brand-lightBlue">Retail</span> Operations.
          </h1>
          <p className="mt-8 text-slate-400 text-lg font-bold max-w-md leading-relaxed">
            The next generation of point-of-sale intelligence. 
            Real-time tracking, unified inventory, and premium analytics.
          </p>
        </div>

      </div>

      {/* Right Login Panel */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 relative">
        <div className="max-w-[440px] w-full">
          
          <div className="mb-12">
            <h2 className="text-4xl font-black text-brand-navy tracking-tight mb-3">Welcome Back</h2>
            <p className="text-slate-400 font-bold">Please enter your credentials to access the terminal.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Email Field */}
            <div className="space-y-2">
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
              <div className="relative group">
                <Mail className="w-5 h-5 text-slate-300 absolute left-4 top-1/2 -translate-y-1/2 group-focus-within:text-brand-blue transition-colors" />
                <input 
                  type="email" 
                  required
                  autoComplete="email"
                  placeholder="admin@scstix.com"
                  className="w-full bg-white border-2 border-slate-100 focus:border-brand-blue/30 focus:ring-4 focus:ring-brand-blue/5 rounded-2xl py-4 pl-12 pr-4 text-sm font-bold text-brand-navy outline-none transition-all placeholder:text-slate-200 shadow-sm"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-2">
              <div className="flex justify-between items-center ml-1">
                <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Password</label>
                <button type="button" className="text-[11px] font-black text-brand-blue uppercase tracking-widest hover:text-brand-navy transition-colors">Forgot?</button>
              </div>
              <div className="relative group">
                <Lock className="w-5 h-5 text-slate-300 absolute left-4 top-1/2 -translate-y-1/2 group-focus-within:text-brand-blue transition-colors" />
                <button 
                  type="button"
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-500"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
                <input 
                  type={showPassword ? "text" : "password"} 
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className="w-full bg-white border-2 border-slate-100 focus:border-brand-blue/30 focus:ring-4 focus:ring-brand-blue/5 rounded-2xl py-4 pl-12 pr-4 text-sm font-bold text-brand-navy outline-none transition-all placeholder:text-slate-200 shadow-sm"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="flex items-start gap-3 bg-red-50 p-4 rounded-2xl border border-red-100 text-red-600 animate-in fade-in slide-in-from-top-2 duration-300">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <p className="text-xs font-black tracking-tight leading-tight uppercase">{error}</p>
              </div>
            )}

            {/* Remember Me */}
            <div className="flex items-center gap-3 ml-1">
               <input type="checkbox" id="remember" className="w-5 h-5 rounded-lg border-2 border-slate-100 text-brand-blue focus:ring-brand-blue transition-all cursor-pointer" />
               <label htmlFor="remember" className="text-xs font-black text-slate-400 uppercase tracking-tight cursor-pointer">Remember this terminal</label>
            </div>

            {/* Submit Button */}
            <button 
               type="submit" 
               disabled={loading}
               className="w-full bg-brand-navy text-white py-5 rounded-[24px] font-black text-sm uppercase tracking-widest shadow-xl shadow-brand-navy/30 hover:bg-brand-blue hover:shadow-brand-blue/30 transition-all flex items-center justify-center gap-3 disabled:opacity-50 group active:scale-[0.98]"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  Connect Securely
                  <CheckCircle2 className="w-5 h-5 opacity-0 group-hover:opacity-100 transition-opacity" />
                </>
              )}
            </button>
          </form>

          {/* Bottom helper */}
          <div className="mt-12 pt-8 border-t border-slate-100 flex items-center justify-center gap-4">
             <div className="flex items-center gap-2 text-slate-300 font-black uppercase text-[10px] tracking-widest">
               <Terminal className="w-4 h-4" />
               SECURE KEY ENCRYPTION
             </div>
             <span className="w-1.5 h-1.5 bg-slate-100 rounded-full"></span>
             <div className="flex items-center gap-2 text-slate-300 font-black uppercase text-[10px] tracking-widest">
               v1.4.2
             </div>
          </div>

        </div>
      </div>
    </div>
  );
}
