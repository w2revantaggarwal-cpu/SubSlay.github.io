import React, { useId } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/src/lib/cn';
import { useReducedMotion } from '@/src/hooks';

interface SubSlayerLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  tone?: 'dark' | 'light';
  className?: string;
}

const SIZE_MAP = {
  sm: 28,
  md: 34,
  lg: 42,
} as const;

export const SubSlayerLogo: React.FC<SubSlayerLogoProps> = ({
  size = 'md',
  showWordmark = true,
  tone = 'dark',
  className,
}) => {
  const uid = useId().replace(/:/g, '');
  const reducedMotion = useReducedMotion();
  const px = SIZE_MAP[size];

  return (
    <span className={cn('group/logo inline-flex items-center gap-2.5 select-none', className)}>
      <motion.span
        whileHover={reducedMotion ? undefined : { rotate: -6, scale: 1.07 }}
        whileTap={reducedMotion ? undefined : { scale: 0.94 }}
        transition={{ type: 'spring', stiffness: 420, damping: 20 }}
        className="relative inline-flex items-center justify-center shrink-0"
        style={{ width: px, height: px }}
      >
        <svg
          width={px}
          height={px}
          viewBox="0 0 40 40"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="overflow-visible"
        >
          <defs>
            <linearGradient id={`ss-monolith-${uid}`} x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#181B22" />
              <stop offset="100%" stopColor="#08090B" />
            </linearGradient>
            <linearGradient id={`ss-slash-${uid}`} x1="7" y1="33" x2="33" y2="7" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#10D48E" />
              <stop offset="65%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#F5F5F0" />
            </linearGradient>
          </defs>

          {/* Architectural Bauhaus Frame */}
          <rect
            x="2"
            y="2"
            width="36"
            height="36"
            rx="9"
            fill={`url(#ss-monolith-${uid})`}
            stroke="#3B6EFF"
            strokeOpacity="0.65"
            strokeWidth="1.6"
          />

          {/* Subtle Inner Corner Bracket */}
          <path
            d="M7 13V7H13M27 33H33V27"
            stroke="rgba(245,245,240,0.2)"
            strokeWidth="1.3"
            strokeLinecap="round"
          />

          {/* Twin Geometric Vermilion Fangs */}
          <path d="M12.5 11.5L16.2 23.2L19.8 11.5Z" fill="#FF453A" />
          <path d="M20.2 11.5L23.8 23.2L27.5 11.5Z" fill="#FF6961" fillOpacity="0.92" />

          {/* Diagonal Jade-to-Bone Slayer Blade */}
          <path
            d="M8.5 31.5L31.5 8.5"
            stroke={`url(#ss-slash-${uid})`}
            strokeWidth="3"
            strokeLinecap="round"
            className="transition-all duration-200 group-hover/logo:drop-shadow-[0_0_8px_rgba(16,212,142,0.85)]"
          />

          {/* Precision Cobalt Pivot Dot */}
          <circle cx="31.5" cy="8.5" r="2.2" fill="#F5F5F0" />
        </svg>
      </motion.span>

      {showWordmark && (
        <span
          className={cn(
            'font-[var(--ss-font-display)] font-extrabold tracking-tight whitespace-nowrap shrink-0',
            tone === 'light' ? 'text-[#0B0C10]' : 'text-[#F5F5F0]'
          )}
        >
          Sub<span className="text-[#FF453A]">Slayer</span>
        </span>
      )}
    </span>
  );
};
