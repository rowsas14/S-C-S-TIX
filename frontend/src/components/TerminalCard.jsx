import React from 'react';
import { ArrowRight } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export default function TerminalCard({
  title,
  description,
  actionText,
  onAction,
  icon: Icon,
  variant = 'default',
  badge,
  className
}) {
  const isNavy = variant === 'navy';
  const isLight = variant === 'light';

  return (
    <div
      onClick={onAction}
      className={cn(
        "relative group overflow-hidden rounded-[40px] p-10 transition-all active:scale-95 cursor-pointer flex flex-col justify-between h-full border-2",
        isNavy ? "bg-brand-primary text-white shadow-2xl shadow-brand-primary/20 border-brand-primary" :
          isLight ? "bg-brand-primary/5 text-brand-navy border-brand-primary/10 hover:bg-brand-primary/10" :
            "bg-white border-slate-100 text-brand-navy shadow-sm hover:shadow-xl hover:border-brand-primary/20",
        className
      )}
    >
      {/* Background Decor - Semantic Visual Cue */}
      {isNavy && (
        <div className="absolute top-0 right-0 p-12 text-white/5 group-hover:text-white/10 transition-colors pointer-events-none">
          <Icon className="w-48 h-48 -rotate-12 translate-x-12 -translate-y-12" />
        </div>
      )}

      <div className="flex flex-row gap-10 min-h-0 h-full">
        <div className="flex-1 flex flex-col justify-between min-w-0">
          <div className="flex flex-col">
            <div className="flex items-center mb-8">
              {badge && (
                <span className={cn(
                  "px-5 py-2 rounded-xl text-[11px] font-black tracking-[0.3em] uppercase border",
                  isNavy ? "bg-white/10 text-white border-white/20" : "bg-brand-navy text-white border-brand-navy"
                )}>
                  {badge}
                </span>
              )}
            </div>

            <h2 className={cn(
              "text-5xl font-black tracking-tight mb-4 leading-tight",
              isNavy ? "text-white" : "text-brand-navy"
            )}>
              {title}
            </h2>
            <p className={cn(
              "text-lg font-black leading-relaxed opacity-70",
              isNavy ? "text-white" : "text-slate-500"
            )}>
              {description}
            </p>
          </div>

          <div className="mt-8 flex items-center gap-2 group/btn">
            <span className={cn(
              "text-[11px] font-black tracking-[0.3em] px-8 py-5 rounded-[24px] flex items-center gap-4 transition-all uppercase",
              isNavy ? "bg-white text-brand-primary shadow-xl" : "bg-brand-primary text-white shadow-lg shadow-brand-primary/20"
            )}>
              {actionText}
              <ArrowRight className="w-5 h-5" />
            </span>
          </div>
        </div>

        <div className="flex flex-col items-end pt-2">
          <div className={cn(
            "w-20 h-20 rounded-[28px] flex items-center justify-center transition-all shadow-premium",
            isNavy ? "bg-white/10 text-white border border-white/20" : "bg-white text-brand-primary border border-slate-100"
          )}>
            <Icon className="w-10 h-10" strokeWidth={2.5} />
          </div>
        </div>
      </div>
    </div>
  );
}
