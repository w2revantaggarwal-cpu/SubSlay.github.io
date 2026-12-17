import React, { forwardRef, type ButtonHTMLAttributes, type MouseEvent } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/src/lib/cn';
import { useMagnetic, useRipple } from '@/src/hooks';
import { soundEngine } from '@/src/utils/sound';

export type ButtonVariant =
  | 'primary'
  | 'bone'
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
    'bg-[#1E5BFF] text-[#F4F3EE] hover:bg-[#1748CC] border border-[#1E5BFF] shadow-[0_8px_24px_-10px_rgba(30,91,255,0.65)]',
  bone:
    'bg-[#F4F3EE] text-[#08090B] font-semibold hover:bg-white border border-[#F4F3EE] shadow-[0_8px_22px_-10px_rgba(244,243,238,0.35)]',
  secondary:
    'bg-[#0E1016] text-[#F4F3EE] hover:bg-[#171A23] border border-white/20',
  danger:
    'bg-[#D9381E] text-[#F4F3EE] hover:bg-[#B82D16] border border-[#D9381E] shadow-[0_8px_24px_-10px_rgba(217,56,30,0.6)]',
  emerald:
    'bg-[#10D48E] text-[#041A12] font-semibold hover:bg-[#0EC080] border border-[#10D48E] shadow-[0_8px_24px_-10px_rgba(16,212,142,0.5)]',
  ghost:
    'bg-transparent text-zinc-300 hover:bg-white/[0.06] hover:text-[#F4F3EE] border border-transparent',
  outline:
    'bg-transparent text-[#F4F3EE] hover:bg-[#F4F3EE] hover:text-[#08090B] border border-white/25 hover:border-[#F4F3EE]',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-9 px-3.5 text-[11px] font-mono uppercase tracking-[0.11em] gap-1.5 rounded-none',
  md: 'h-10 px-4 text-xs font-mono uppercase tracking-[0.11em] gap-2 rounded-none',
  lg: 'h-11 px-5 text-xs font-mono uppercase tracking-[0.12em] gap-2 rounded-none',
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
      soundEngine.playClick();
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
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#08090B]',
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
