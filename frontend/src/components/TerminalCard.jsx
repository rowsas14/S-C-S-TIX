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
        "relative group overflow-hidden rounded-[24px] md:rounded-[32px] p-6 md:p-8 lg:p-7 transition-all active:scale-95 cursor-pointer flex flex-col justify-between h-full",
        isNavy ? "bg-brand-navy text-white shadow-xl shadow-brand-navy/20" :
          isLight ? "bg-brand-blue/10 text-brand-navy hover:bg-brand-blue/15" :
            "bg-white border border-slate-50 text-brand-navy shadow-premium hover:shadow-xl",
        className
      )}
    >
      {/* Background Decor */}
      {isNavy && (
        <div className="absolute top-0 right-0 p-8 text-white/5 group-hover:text-white/10 transition-colors">
          <Icon className="w-32 h-32 -rotate-12 translate-x-8 -translate-y-8" />
        </div>
      )}

      <div className="flex flex-row gap-6 min-h-0 h-full">
        <div className="flex-1 flex flex-col justify-between min-w-0">
          <div className="flex flex-col">
            <div className="flex items-center mb-4 lg:mb-6">
              {badge && (
                <span className={cn(
                  "px-3 py-1.5 rounded-full text-[10px] font-bold tracking-widest uppercase",
                  isNavy ? "bg-white/10 text-white/70" : "bg-brand-navy text-white"
                )}>
                  {badge}
                </span>
              )}
            </div>

            <h2 className={cn(
              "text-xl md:text-2xl lg:text-3xl xl:text-4xl font-extrabold tracking-tight mb-2 lg:mb-3",
              isNavy ? "text-white" : "text-brand-navy"
            )}>
              {title}
            </h2>
            <p className={cn(
              "text-sm md:text-base lg:text-lg font-medium leading-relaxed text-balance",
              isNavy ? "text-white/60" : "text-slate-500"
            )}>
              {description}
            </p>
          </div>

          <div className="mt-4 lg:mt-5 flex items-center gap-2 group/btn">
            <span className={cn(
              "text-xs md:text-sm font-bold tracking-tight px-4 md:px-6 py-2 md:py-3 lg:py-3.5 rounded-2xl flex items-center gap-2 transition-all",
              isNavy ? "bg-[#D9E6FE] text-brand-navy" : "text-brand-blue group-hover:translate-x-1"
            )}>
              {actionText}
              <ArrowRight className="w-4 h-4" />
            </span>
          </div>
        </div>

        <div className="flex flex-col items-end pt-2">
          <div className={cn(
            "p-3 lg:p-5 rounded-3xl flex items-center justify-center transition-all shadow-sm",
            isNavy ? "bg-white/10 text-white" : "bg-white text-brand-blue border border-slate-100"
          )}>
            <Icon className="w-6 h-6 lg:w-8 lg:h-8" />
          </div>
        </div>
      </div>
    </div>
  );
}
