import React, { useId } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/src/lib/cn';
import { SPRINGS } from '@/src/lib/motion';
import { useReducedMotion } from '@/src/hooks';

export interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
  className?: string;
}

export const Toggle: React.FC<ToggleProps> = ({
  checked,
  onChange,
  label,
  description,
  disabled = false,
  className,
}) => {
  const id = useId();
  const reducedMotion = useReducedMotion();

  return (
    <div
      className={cn(
        'flex items-center justify-between gap-4',
        disabled && 'opacity-50 pointer-events-none',
        className
      )}
    >
      {(label || description) && (
        <div className="min-w-0">
          {label && (
            <label
              htmlFor={id}
              className="block text-sm font-medium text-slate-100 cursor-pointer select-none"
            >
              {label}
            </label>
          )}
          {description && (
            <p className="text-xs text-slate-400 mt-0.5">{description}</p>
          )}
        </div>
      )}

      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label ?? 'Toggle switch'}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border p-0.5 transition-colors duration-[var(--duration-short)]',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE] focus-visible:ring-offset-2 focus-visible:ring-offset-[#070A14]',
          checked
            ? 'bg-[#7C3AED] border-[#A78BFA]/40'
            : 'bg-[#121A33] border-white/15'
        )}
      >
        <motion.span
          initial={false}
          animate={{ x: checked ? 20 : 0 }}
          transition={reducedMotion ? { duration: 0 } : SPRINGS.bouncy}
          className="block h-4.5 w-4.5 rounded-full bg-white shadow-sm"
        />
      </button>
    </div>
  );
};
