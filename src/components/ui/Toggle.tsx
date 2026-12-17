import React, { useId } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/src/lib/cn';
import { SPRINGS } from '@/src/lib/motion';
import { useReducedMotion } from '@/src/hooks';
import { soundEngine } from '@/src/utils/sound';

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
              className="block text-sm font-medium text-[#F5F5F0] cursor-pointer select-none"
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
        onClick={() => {
          soundEngine.playToggle(!checked);
          onChange(!checked);
        }}
        className={cn(
          'relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-none border p-0.5 transition-colors duration-[var(--duration-short)]',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E5BFF] focus-visible:ring-offset-2 focus-visible:ring-offset-black',
          checked
            ? 'bg-[#1E5BFF] border-[#1E5BFF]'
            : 'bg-[#08090B] border-white/25'
        )}
      >
        <motion.span
          initial={false}
          animate={{ x: checked ? 20 : 0 }}
          transition={reducedMotion ? { duration: 0 } : SPRINGS.bouncy}
          className="block h-4.5 w-4.5 rounded-none bg-[#F4F3EE]"
        />
      </button>
    </div>
  );
};
