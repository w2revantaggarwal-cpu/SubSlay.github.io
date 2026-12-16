import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/src/lib/cn';
import { DURATIONS, EASINGS } from '@/src/lib/motion';
import { useReducedMotion } from '@/src/hooks';

export interface ProgressRingProps {
  value: number;
  max?: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  interpolateSeverity?: boolean;
  label?: string;
  sublabel?: string;
  className?: string;
}

function interpolateSeverityColor(ratio: number): string {
  // 0 -> emerald #10B981, 0.5 -> amber #F59E0B, 1 -> crimson #FF2D55
  const clamped = Math.max(0, Math.min(1, ratio));
  if (clamped <= 0.5) {
    const t = clamped / 0.5;
    const r = Math.round(16 + (245 - 16) * t);
    const g = Math.round(185 + (158 - 185) * t);
    const b = Math.round(129 + (11 - 129) * t);
    return `rgb(${r}, ${g}, ${b})`;
  }
  const t = (clamped - 0.5) / 0.5;
  const r = Math.round(245 + (255 - 245) * t);
  const g = Math.round(158 + (45 - 158) * t);
  const b = Math.round(11 + (85 - 11) * t);
  return `rgb(${r}, ${g}, ${b})`;
}

export const ProgressRing: React.FC<ProgressRingProps> = ({
  value,
  max = 100,
  size = 148,
  strokeWidth = 11,
  color,
  interpolateSeverity = false,
  label,
  sublabel,
  className,
}) => {
  const reducedMotion = useReducedMotion();
  const safeMax = max <= 0 ? 1 : max;
  const safeValue = !Number.isFinite(value) || max <= 0 ? 0 : Math.max(0, Math.min(safeMax, value));
  const ratio = max <= 0 ? 0 : safeValue / safeMax;

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - ratio);

  const strokeColor =
    color ?? (interpolateSeverity ? interpolateSeverityColor(ratio) : '#7C3AED');

  return (
    <div
      className={cn('relative inline-flex items-center justify-center', className)}
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        role="img"
        aria-label={label ? `${label}: ${Math.round(ratio * 100)}%` : `${Math.round(ratio * 100)}%`}
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255, 255, 255, 0.08)"
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={
            reducedMotion
              ? { strokeDashoffset: dashOffset }
              : { strokeDashoffset: circumference }
          }
          animate={{ strokeDashoffset: dashOffset }}
          transition={
            reducedMotion
              ? { duration: 0 }
              : { duration: DURATIONS.long * 1.4, ease: EASINGS.decelerate }
          }
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-3">
        <span
          className="font-mono tabular-nums text-2xl font-bold tracking-tight"
          style={{ color: interpolateSeverity ? strokeColor : '#FFFFFF' }}
        >
          {Math.round(safeValue)}
        </span>
        {label && (
          <span className="mt-0.5 text-[11px] font-medium text-slate-300 leading-tight">
            {label}
          </span>
        )}
        {sublabel && (
          <span className="text-[10px] text-slate-400 leading-tight">
            {sublabel}
          </span>
        )}
      </div>
    </div>
  );
};
