import React, { type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/src/lib/cn';
import { useReducedMotion } from '@/src/hooks';
import { Button } from './Button';

export interface EmptyStateProps {
  icon?: ReactNode;
  illustration?: ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  pulseAction?: boolean;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  illustration,
  title,
  description,
  actionLabel,
  onAction,
  pulseAction = false,
  className,
}) => {
  const reducedMotion = useReducedMotion();

  return (
    <div
      className={cn(
        'glass-panel rounded-2xl px-6 py-12 flex flex-col items-center text-center',
        className
      )}
    >
      {illustration ? (
        <motion.div
          animate={reducedMotion ? undefined : { y: [-4, 4, -4] }}
          transition={
            reducedMotion
              ? undefined
              : { duration: 4.5, repeat: Infinity, ease: 'easeInOut' }
          }
          className="mb-5"
        >
          {illustration}
        </motion.div>
      ) : (
        icon && (
          <motion.div
            animate={reducedMotion ? undefined : { y: [-3, 3, -3] }}
            transition={
              reducedMotion
                ? undefined
                : { duration: 4, repeat: Infinity, ease: 'easeInOut' }
            }
            className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#121A33] border border-white/10 text-[#A78BFA] shadow-lg"
          >
            {icon}
          </motion.div>
        )
      )}

      <h3 className="text-lg font-semibold text-white tracking-tight text-balance">
        {title}
      </h3>
      <p className="mt-2 max-w-md text-sm text-slate-400 leading-relaxed">
        {description}
      </p>

      {actionLabel && onAction && (
        <div className="relative mt-6">
          {pulseAction && !reducedMotion && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -inset-1 rounded-xl bg-[#7C3AED]/30 blur-md animate-pulse"
            />
          )}
          <Button
            variant="primary"
            magnetic
            onClick={onAction}
            className="relative"
          >
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
};
