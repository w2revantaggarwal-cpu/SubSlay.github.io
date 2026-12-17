import React, { useRef, useState, type HTMLAttributes, type MouseEvent } from 'react';
import { cn } from '@/src/lib/cn';
import { useReducedMotion } from '@/src/hooks';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  raised?: boolean;
  interactive?: boolean;
  spotlight?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const PADDING_MAP = {
  none: 'p-0',
  sm: 'p-4',
  md: 'p-5',
  lg: 'p-6',
} as const;

export const Card: React.FC<CardProps> = ({
  raised = false,
  interactive = false,
  spotlight,
  padding = 'md',
  className,
  children,
  onMouseMove,
  onMouseLeave,
  ...props
}) => {
  const reducedMotion = useReducedMotion();
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [spot, setSpot] = useState<{ x: number; y: number; visible: boolean }>({
    x: 0,
    y: 0,
    visible: false,
  });

  const enableSpotlight = (spotlight ?? interactive) && !reducedMotion;

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (enableSpotlight && cardRef.current) {
      const rect = cardRef.current.getBoundingClientRect();
      setSpot({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        visible: true,
      });
    }
    onMouseMove?.(e);
  };

  const handleMouseLeave = (e: MouseEvent<HTMLDivElement>) => {
    if (enableSpotlight) {
      setSpot((prev) => ({ ...prev, visible: false }));
    }
    onMouseLeave?.(e);
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={cn(
        'relative overflow-hidden rounded-none transition-[border-color,background-color,box-shadow,transform] duration-[var(--duration-short)] ease-[var(--ease-decelerate)]',
        raised ? 'glass-raised' : 'glass-panel',
        interactive && 'hover:border-[#F4F3EE]/35 hover:bg-[#101218]',
        PADDING_MAP[padding],
        className
      )}
      {...props}
    >
      {enableSpotlight && spot.visible && (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-px rounded-none transition-opacity duration-200"
            style={{
              background: `radial-gradient(260px circle at ${spot.x}px ${spot.y}px, rgba(30, 91, 255, 0.12), rgba(244, 243, 238, 0.04) 45%, transparent 75%)`,
            }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-none transition-opacity duration-200"
            style={{
              padding: '1px',
              background: `radial-gradient(210px circle at ${spot.x}px ${spot.y}px, rgba(244, 243, 238, 0.48), rgba(30, 91, 255, 0.32) 45%, transparent 75%)`,
              WebkitMask:
                'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
              WebkitMaskComposite: 'xor',
              maskComposite: 'exclude',
            }}
          />
        </>
      )}
      {children}
    </div>
  );
};
