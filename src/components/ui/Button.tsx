import React, { forwardRef, type ButtonHTMLAttributes, type MouseEvent } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/src/lib/cn';
import { useMagnetic, useRipple } from '@/src/hooks';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'danger'
  | 'emerald'
  | 'ghost'
  | 'outline';

export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  magnetic?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#7C3AED] text-white hover:bg-[#6D28D9] shadow-[0_8px_24px_-6px_rgba(124,58,237,0.5)] border border-white/15',
  secondary:
    'bg-[#121A33] text-slate-100 hover:bg-[#192445] border border-white/10',
  danger:
    'bg-[#FF2D55] text-white hover:bg-[#E11D48] shadow-[0_8px_24px_-6px_rgba(255,45,85,0.45)] border border-white/15',
  emerald:
    'bg-[#10B981] text-[#05140E] font-semibold hover:bg-[#059669] hover:text-white shadow-[0_8px_24px_-6px_rgba(16,185,129,0.45)] border border-white/15',
  ghost:
    'bg-transparent text-slate-300 hover:bg-white/[0.06] hover:text-white border border-transparent',
  outline:
    'bg-transparent text-slate-200 hover:bg-white/[0.06] border border-white/15 hover:border-white/25',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-9 px-3.5 text-xs gap-1.5 rounded-xl',
  md: 'h-10 px-4 text-sm gap-2 rounded-xl',
  lg: 'h-11 px-5 text-sm gap-2 rounded-xl',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      loading = false,
      magnetic = false,
      leftIcon,
      rightIcon,
      disabled,
      className,
      children,
      onClick,
      onMouseMove,
      onMouseLeave,
      type = 'button',
      style,
      ...props
    },
    forwardedRef
  ) => {
    const { ripples, triggerRipple } = useRipple();
    const { ref: magneticRef, offset, handlers } = useMagnetic<HTMLButtonElement>({
      enabled: magnetic && !disabled && !loading,
    });

    const isDisabled = disabled || loading;

    const setRefs = (node: HTMLButtonElement | null) => {
      magneticRef.current = node;
      if (typeof forwardedRef === 'function') {
        forwardedRef(node);
      } else if (forwardedRef) {
        forwardedRef.current = node;
      }
    };

    const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
      if (isDisabled) return;
      triggerRipple(event);
      onClick?.(event);
    };

    const handleMouseMove = (event: MouseEvent<HTMLButtonElement>) => {
      handlers.onMouseMove(event);
      onMouseMove?.(event);
    };

    const handleMouseLeave = (event: MouseEvent<HTMLButtonElement>) => {
      handlers.onMouseLeave();
      onMouseLeave?.(event);
    };

    return (
      <button
        ref={setRefs}
        type={type}
        disabled={isDisabled}
        onClick={handleClick}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          ...style,
          transform:
            magnetic && (offset.x !== 0 || offset.y !== 0)
              ? `translate3d(${offset.x}px, ${offset.y}px, 0)`
              : style?.transform,
        }}
        className={cn(
          'group relative inline-flex items-center justify-center font-medium whitespace-nowrap shrink-0 select-none overflow-hidden',
          'transition-[background-color,border-color,color,box-shadow,transform,opacity] duration-[var(--duration-micro)] ease-[var(--ease-standard)]',
          'hover:-translate-y-[2px] hover:scale-[1.02] active:translate-y-0 active:scale-[0.97]',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE] focus-visible:ring-offset-2 focus-visible:ring-offset-[#070A14]',
          'disabled:opacity-50 disabled:pointer-events-none cursor-pointer',
          VARIANT_CLASSES[variant],
          SIZE_CLASSES[size],
          className
        )}
        {...props}
      >
        {ripples.map((ripple) => (
          <span
            key={ripple.id}
            aria-hidden="true"
            className="animate-ss-ripple pointer-events-none absolute rounded-full bg-white/30"
            style={{
              left: ripple.x,
              top: ripple.y,
              width: ripple.size,
              height: ripple.size,
            }}
          />
        ))}

        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
        ) : (
          leftIcon && (
            <span className="shrink-0 transition-transform duration-150 group-hover:scale-110 group-hover:-rotate-6">
              {leftIcon}
            </span>
          )
        )}
        <span className="relative z-10 inline-flex items-center gap-1.5">{children}</span>
        {!loading && rightIcon && (
          <span className="shrink-0 transition-transform duration-150 group-hover:scale-110 group-hover:translate-x-0.5">
            {rightIcon}
          </span>
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';
