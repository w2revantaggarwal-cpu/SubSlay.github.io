import React, { type HTMLAttributes } from 'react';
import { cn } from '@/src/lib/cn';

export type BadgeVariant =
  | 'neutral'
  | 'crimson'
  | 'emerald'
  | 'violet'
  | 'amber'
  | 'cyan'
  | 'magenta';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: 'sm' | 'md';
  icon?: React.ReactNode;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  neutral: 'bg-white/[0.06] text-slate-300 border-white/10',
  crimson: 'bg-[#FF2D55]/15 text-[#FF6B86] border-[#FF2D55]/30',
  emerald: 'bg-[#10B981]/15 text-[#34D399] border-[#10B981]/30',
  violet: 'bg-[#7C3AED]/18 text-[#A78BFA] border-[#7C3AED]/35',
  amber: 'bg-[#F59E0B]/15 text-[#FBBF24] border-[#F59E0B]/30',
  cyan: 'bg-[#22D3EE]/15 text-[#67E8F9] border-[#22D3EE]/30',
  magenta: 'bg-[#F472B6]/15 text-[#F9A8D4] border-[#F472B6]/30',
};

const SIZE_CLASSES = {
  sm: 'px-2 py-0.5 text-[11px] gap-1',
  md: 'px-2.5 py-1 text-xs gap-1.5',
} as const;

export const Badge: React.FC<BadgeProps> = ({
  variant = 'neutral',
  size = 'sm',
  icon,
  className,
  children,
  ...props
}) => {
  return (
    <span
      className={cn(
        'inline-flex items-center font-medium rounded-full border whitespace-nowrap shrink-0 leading-none',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className
      )}
      {...props}
    >
      {icon && <span className="shrink-0">{icon}</span>}
      <span>{children}</span>
    </span>
  );
};
