import React, { type HTMLAttributes } from 'react';
import { cn } from '@/src/lib/cn';

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'text' | 'card' | 'circle' | 'rect';
}

export const Skeleton: React.FC<SkeletonProps> = ({
  variant = 'rect',
  className,
  ...props
}) => {
  const variantClasses = {
    text: 'h-4 w-full rounded-none',
    card: 'h-36 w-full rounded-none',
    circle: 'h-10 w-10 rounded-full',
    rect: 'h-10 w-full rounded-none',
  }[variant];

  return (
    <div
      aria-hidden="true"
      className={cn(
        'relative overflow-hidden bg-[#12151E] border border-white/15',
        variantClasses,
        className
      )}
      {...props}
    >
      <div
        className="animate-ss-shimmer absolute inset-0 bg-gradient-to-r from-transparent via-white/[0.07] to-transparent"
      />
    </div>
  );
};
