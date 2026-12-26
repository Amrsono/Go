import React, { useState } from 'react';
import { HelpCircle, Sparkles } from 'lucide-react';

/**
 * Wraps any section to show an interactive floating process guide bubble on hover
 * when View-Only (Customer Preview) mode is enabled.
 * In Admin mode (enabled=false), it renders children untouched.
 */
export default function HelpBubble({
  enabled = false,
  step,
  title,
  message,
  bullets = [],
  position = 'top',
  align = 'center',
  badgePosition = 'top-right',
  showBadge = true,
  className = '',
  children
}) {
  const [open, setOpen] = useState(false);

  if (!enabled) {
    return className ? <div className={className}>{children}</div> : <>{children}</>;
  }

  // Bubble placement classes
  const positionClasses = {
    top: 'bottom-full mb-3',
    bottom: 'top-full mt-3',
    left: 'right-full mr-3 top-1/2 -translate-y-1/2',
    right: 'left-full ml-3 top-1/2 -translate-y-1/2'
  };

  const alignClasses =
    position === 'top' || position === 'bottom'
      ? {
          left: 'left-0',
          center: 'left-1/2 -translate-x-1/2',
          right: 'right-0'
        }[align] || 'left-1/2 -translate-x-1/2'
      : '';

  const arrowClasses = {
    top: `top-full -mt-[5px] border-r border-b ${
      align === 'left' ? 'left-7' : align === 'right' ? 'right-7' : 'left-1/2 -translate-x-1/2'
    }`,
    bottom: `bottom-full -mb-[5px] border-l border-t ${
      align === 'left' ? 'left-7' : align === 'right' ? 'right-7' : 'left-1/2 -translate-x-1/2'
    }`,
    left: 'left-full -ml-[5px] top-1/2 -translate-y-1/2 border-t border-r',
    right: 'right-full -mr-[5px] top-1/2 -translate-y-1/2 border-b border-l'
  };

  const badgeCorner =
    badgePosition === 'top-left' ? 'top-2.5 left-2.5' : 'top-2.5 right-2.5';

  return (
    <div
      className={`relative group/help ${open ? 'z-50' : 'z-10'} ${className}`}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      {/* Subtle dashed/glowing halo while hovering in View-Only mode */}
      <div
        className={`relative h-full rounded-2xl transition-all duration-200 ${
          open ? 'ring-1 ring-cyan-400/50 shadow-[0_0_24px_-6px_rgba(56,189,248,0.45)]' : ''
        }`}
      >
        {children}

        {/* Small visual hint icon indicating a hover guide is available */}
        {showBadge && (
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute ${badgeCorner} z-20 flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider border transition-all duration-200 ${
              open
                ? 'bg-cyan-400 text-slate-950 border-cyan-300 shadow-md shadow-cyan-400/40 scale-105'
                : 'bg-slate-950/85 text-cyan-300 border-cyan-400/40 backdrop-blur-sm help-dot-pulse'
            }`}
          >
            <HelpCircle className="w-3 h-3" />
            <span className="hidden sm:inline">How it works</span>
          </div>
        )}
      </div>

      {/* Floating Speech Bubble */}
      {open && (
        <div
          role="tooltip"
          className={`pointer-events-none absolute ${positionClasses[position]} ${alignClasses} z-[70] w-72 sm:w-80 max-w-[calc(100vw-2rem)] help-bubble-pop`}
        >
          <div className="relative rounded-2xl bg-slate-950/95 backdrop-blur-xl border border-cyan-400/50 shadow-[0_18px_45px_-12px_rgba(0,0,0,0.85),0_0_25px_-8px_rgba(56,189,248,0.45)] p-4 text-left">
            {/* Pointer Arrow */}
            <div
              className={`absolute w-2.5 h-2.5 rotate-45 bg-slate-950 border-cyan-400/50 ${arrowClasses[position]}`}
            />

            {step && (
              <div className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-widest text-cyan-300 bg-cyan-500/15 border border-cyan-400/30 px-2 py-0.5 rounded-full mb-2">
                <Sparkles className="w-2.5 h-2.5" />
                {step}
              </div>
            )}

            <div className="text-xs font-black text-white leading-snug mb-1">
              {title}
            </div>

            <p className="text-[11px] text-slate-300 leading-relaxed">
              {message}
            </p>

            {bullets.length > 0 && (
              <ul className="mt-2.5 pt-2.5 border-t border-white/10 space-y-1">
                {bullets.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-1.5 text-[10.5px] text-cyan-100/90 leading-snug"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 mt-1 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
