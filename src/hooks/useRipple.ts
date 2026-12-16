import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react';
import { useReducedMotion } from './useReducedMotion';

export interface RippleItem {
  id: number;
  x: number;
  y: number;
  size: number;
}

export function useRipple(durationMs = 520) {
  const [ripples, setRipples] = useState<RippleItem[]>([]);
  const nextId = useRef(0);
  const timers = useRef<number[]>([]);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    return () => {
      timers.current.forEach((id) => window.clearTimeout(id));
      timers.current = [];
    };
  }, []);

  const triggerRipple = useCallback(
    (event: MouseEvent<HTMLElement>) => {
      if (reducedMotion) return;

      const target = event.currentTarget;
      const rect = target.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 2.2;
      const x = event.clientX ? event.clientX - rect.left : rect.width / 2;
      const y = event.clientY ? event.clientY - rect.top : rect.height / 2;

      const id = ++nextId.current;
      setRipples((prev) => [...prev, { id, x, y, size }]);

      const timer = window.setTimeout(() => {
        setRipples((prev) => prev.filter((item) => item.id !== id));
      }, durationMs);

      timers.current.push(timer);
    },
    [durationMs, reducedMotion]
  );

  return { ripples, triggerRipple };
}
