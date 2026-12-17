import React, { forwardRef, useId, type SelectHTMLAttributes } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/src/lib/cn';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: SelectOption[];
  error?: string;
  placeholder?: string;
  containerClassName?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      label,
      options,
      error,
      placeholder,
      className,
      containerClassName,
      id,
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const selectId = id ?? generatedId;
    const errorId = `${selectId}-error`;

    return (
      <div className={cn('flex flex-col gap-1.5 w-full', containerClassName)}>
        {label && (
          <label
            htmlFor={selectId}
            className="font-mono text-[10px] uppercase tracking-[0.14em] font-medium text-zinc-400 select-none"
          >
            {label}
          </label>
        )}

        <div className="relative">
          <select
            ref={ref}
            id={selectId}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
            className={cn(
              'h-10 w-full appearance-none rounded-none bg-[#08090B] border px-3 pr-9 text-sm text-[#F4F3EE]',
              'transition-[border-color,box-shadow,background-color] duration-[var(--duration-micro)] ease-[var(--ease-standard)]',
              'focus:outline-none focus:ring-1 focus:ring-offset-0 cursor-pointer',
              error
                ? 'border-[#D9381E] focus:border-[#D9381E] focus:ring-[#D9381E]/40'
                : 'border-white/20 hover:border-white/35 focus:border-[#F4F3EE] focus:ring-[#F4F3EE]/25',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              className
            )}
            {...props}
          >
            {placeholder && (
              <option value="" disabled className="bg-[#111318] text-slate-400">
                {placeholder}
              </option>
            )}
            {options.map((opt) => (
              <option
                key={opt.value}
                value={opt.value}
                disabled={opt.disabled}
                className="bg-[#111318] text-[#F5F5F0]"
              >
                {opt.label}
              </option>
            ))}
          </select>

          <ChevronDown
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
            aria-hidden="true"
          />
        </div>

        {error && (
          <p id={errorId} className="text-xs text-[#FF7A70]" role="alert">
            {error}
          </p>
        )}
      </div>
    );
  }
);

Select.displayName = 'Select';
