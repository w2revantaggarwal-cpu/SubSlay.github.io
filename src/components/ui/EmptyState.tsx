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
        'glass-panel rounded-none px-6 py-12 flex flex-col items-center text-center',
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
            className="mb-4 flex h-14 w-14 items-center justify-center rounded-none bg-[#12151E] border border-white/20 text-[#1E5BFF]"
          >
            {icon}
          </motion.div>
        )
      )}

      <h3 className="text-lg font-bold text-[#F4F3EE] tracking-tight text-balance">
        {title}
      </h3>
      <p className="mt-2 max-w-md text-sm text-zinc-400 leading-relaxed">
        {description}
      </p>

      {actionLabel && onAction && (
        <div className="relative mt-6">
          {pulseAction && !reducedMotion && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -inset-1 rounded-none bg-[#1E5BFF]/25 blur-sm animate-pulse"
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
