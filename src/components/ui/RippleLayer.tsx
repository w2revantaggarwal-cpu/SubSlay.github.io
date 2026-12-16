import React from 'react';
import type { RippleItem } from '@/src/hooks';

interface RippleLayerProps {
  ripples: RippleItem[];
  colorClassName?: string;
}

export const RippleLayer: React.FC<RippleLayerProps> = ({
  ripples,
  colorClassName = 'bg-white/25',
}) => {
  return (
    <>
      {ripples.map((ripple) => (
        <span
          key={ripple.id}
          aria-hidden="true"
          className={`animate-ss-ripple pointer-events-none absolute rounded-full ${colorClassName}`}
          style={{
            left: ripple.x,
            top: ripple.y,
            width: ripple.size,
            height: ripple.size,
          }}
        />
      ))}
    </>
  );
};
