import React, { useId } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/src/lib/cn';
import { useReducedMotion } from '@/src/hooks';

interface SubSlayerLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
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
            <linearGradient id={`ss-bg-${uid}`} x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#191336" />
              <stop offset="100%" stopColor="#090D1C" />
            </linearGradient>
            <linearGradient id={`ss-fang-${uid}`} x1="12" y1="10" x2="28" y2="30" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FF2D55" />
              <stop offset="100%" stopColor="#7C3AED" />
            </linearGradient>
            <linearGradient id={`ss-blade-${uid}`} x1="7" y1="33" x2="33" y2="7" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#10B981" />
              <stop offset="100%" stopColor="#22D3EE" />
            </linearGradient>
          </defs>

          {/* Rounded Obsidian Hex-Shield Backing */}
          <rect
            x="2"
            y="2"
            width="36"
            height="36"
            rx="11"
            fill={`url(#ss-bg-${uid})`}
            stroke="rgba(255,255,255,0.16)"
            strokeWidth="1.5"
          />

          {/* Twin Vampire Fangs / Coin Crest */}
          <path
            d="M11 11.5C11 10.67 11.67 10 12.5 10H27.5C28.33 10 29 10.67 29 11.5V16.5C29 22.8 25 27.6 20 29.8C15 27.6 11 22.8 11 16.5V11.5Z"
            fill={`url(#ss-fang-${uid})`}
            fillOpacity="0.22"
            stroke={`url(#ss-fang-${uid})`}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Left & Right Sharp Fangs */}
          <path
            d="M14.2 12.5L16.4 20.5L18.5 12.5"
            fill="#FF2D55"
            fillOpacity="0.9"
          />
          <path
            d="M21.5 12.5L23.6 20.5L25.8 12.5"
            fill="#FF6B86"
            fillOpacity="0.9"
          />

          {/* Diagonal Slayer Blade Slash */}
          <path
            d="M9.5 29.5L30.5 10.5"
            stroke={`url(#ss-blade-${uid})`}
            strokeWidth="2.8"
            strokeLinecap="round"
            className="transition-all duration-200 group-hover/logo:drop-shadow-[0_0_6px_rgba(34,211,238,0.85)]"
          />
          <circle cx="30.5" cy="10.5" r="2" fill="#22D3EE" />
        </svg>
      </motion.span>

      {showWordmark && (
        <span className="font-[var(--ss-font-display)] font-extrabold tracking-tight text-white whitespace-nowrap shrink-0">
          Sub<span className="text-[#FF6B86]">Slayer</span>
        </span>
      )}
    </span>
  );
};
