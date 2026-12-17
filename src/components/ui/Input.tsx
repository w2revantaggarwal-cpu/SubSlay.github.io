import React, { forwardRef, useId, type InputHTMLAttributes } from 'react';
import { cn } from '@/src/lib/cn';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightElement?: React.ReactNode;
  containerClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      helperText,
      leftIcon,
      rightElement,
      className,
      containerClassName,
      id,
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const errorId = `${inputId}-error`;
    const helperId = `${inputId}-helper`;

    return (
      <div className={cn('flex flex-col gap-1.5 w-full', containerClassName)}>
        {label && (
          <label
            htmlFor={inputId}
            className="font-mono text-[10px] uppercase tracking-[0.14em] font-medium text-zinc-400 select-none"
          >
            {label}
          </label>
        )}

        <div className="relative flex items-center">
          {leftIcon && (
            <span className="pointer-events-none absolute left-3 text-zinc-400">
              {leftIcon}
            </span>
          )}

          <input
            ref={ref}
            id={inputId}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : helperText ? helperId : undefined}
            className={cn(
              'h-10 w-full rounded-none bg-[#08090B] border px-3 text-sm text-[#F4F3EE] placeholder:text-zinc-500',
              'transition-[border-color,box-shadow,background-color] duration-[var(--duration-micro)] ease-[var(--ease-standard)]',
              'focus:outline-none focus:ring-1 focus:ring-offset-0',
              error
                ? 'border-[#D9381E] focus:border-[#D9381E] focus:ring-[#D9381E]/40'
                : 'border-white/20 hover:border-white/35 focus:border-[#F4F3EE] focus:ring-[#F4F3EE]/25',
              leftIcon && 'pl-9',
              rightElement && 'pr-9',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              className
            )}
            {...props}
          />

          {rightElement && (
            <div className="absolute right-2.5 flex items-center">{rightElement}</div>
          )}
        </div>

        {error ? (
          <p id={errorId} className="text-xs text-[#FF7A70]" role="alert">
            {error}
          </p>
        ) : (
          helperText && (
            <p id={helperId} className="text-xs text-slate-400">
              {helperText}
            </p>
          )
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
