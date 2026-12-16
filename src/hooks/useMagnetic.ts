import { useCallback, useRef, useState, type MouseEvent } from 'react';
import { useReducedMotion } from './useReducedMotion';

interface UseMagneticOptions {
  strength?: number;
  enabled?: boolean;
}

export function useMagnetic<T extends HTMLElement = HTMLButtonElement>(
  options: UseMagneticOptions = {}
) {
  const { strength = 0.24, enabled = true } = options;
  const ref = useRef<T | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const reducedMotion = useReducedMotion();

  const onMouseMove = useCallback(
    (event: MouseEvent<T>) => {
      if (!enabled || reducedMotion || !ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const deltaX = (event.clientX - centerX) * strength;
      const deltaY = (event.clientY - centerY) * strength;
      setOffset({ x: deltaX, y: deltaY });
    },
    [enabled, reducedMotion, strength]
  );

  const onMouseLeave = useCallback(() => {
    setOffset({ x: 0, y: 0 });
  }, []);

  return {
    ref,
    offset: enabled && !reducedMotion ? offset : { x: 0, y: 0 },
    handlers: {
      onMouseMove,
      onMouseLeave,
    },
  };
}
