import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from './useReducedMotion';

interface UseCountUpOptions {
  duration?: number;
  decimals?: number;
}

export function useCountUp(target: number, options: UseCountUpOptions = {}): number {
  const { duration = 520, decimals = 0 } = options;
  const reducedMotion = useReducedMotion();
  const [value, setValue] = useState<number>(target);
  const previousRef = useRef<number>(target);

  useEffect(() => {
    if (reducedMotion || duration <= 0) {
      previousRef.current = target;
      setValue(target);
      return;
    }

    const startValue = previousRef.current;
    const delta = target - startValue;
    if (delta === 0) {
      setValue(target);
      return;
    }

    let rafId = 0;
    const startTime = performance.now();
    const factor = 10 ** decimals;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = startValue + delta * eased;
      const rounded = Math.round(current * factor) / factor;
      setValue(rounded);

      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        previousRef.current = target;
        setValue(target);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      previousRef.current = target;
    };
  }, [target, duration, decimals, reducedMotion]);

  return value;
}
