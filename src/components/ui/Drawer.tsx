import React, { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { cn } from '@/src/lib/cn';
import { DURATIONS, SPRINGS } from '@/src/lib/motion';
import { isTopOverlay, pushOverlay, removeOverlay } from '@/src/lib/overlayStack';
import { useBodyScrollLock, useFocusTrap, useReducedMotion } from '@/src/hooks';

export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  subtitle?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  side?: 'right' | 'left';
  widthClassName?: string;
  className?: string;
}

export const Drawer: React.FC<DrawerProps> = ({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  side = 'right',
  widthClassName = 'max-w-lg',
  className,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const overlayIdRef = useRef<symbol>(Symbol('drawer'));
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const id = overlayIdRef.current;
    if (open) {
      pushOverlay(id);
    }
    return () => {
      removeOverlay(id);
    };
  }, [open]);

  const handleEscape = () => {
    if (isTopOverlay(overlayIdRef.current)) {
      onClose();
    }
  };

  useBodyScrollLock(open);
  useFocusTrap(containerRef, open, handleEscape);

  if (typeof document === 'undefined') {
    return null;
  }

  const offscreenX = side === 'right' ? '100%' : '-100%';

  return createPortal(
    <AnimatePresence>
      {open && (
        <div
          className={cn(
            'fixed inset-0 z-40 flex',
            side === 'right' ? 'justify-end' : 'justify-start'
          )}
          role="dialog"
          aria-modal="true"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : DURATIONS.short }}
            onClick={() => {
              if (isTopOverlay(overlayIdRef.current)) onClose();
            }}
            className="fixed inset-0 bg-[#050608]/78 backdrop-blur-sm"
            aria-hidden="true"
          />

          <motion.div
            ref={containerRef}
            tabIndex={-1}
            initial={reducedMotion ? { opacity: 0 } : { x: offscreenX, opacity: 0.6 }}
            animate={reducedMotion ? { opacity: 1 } : { x: 0, opacity: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { x: offscreenX, opacity: 0.6 }}
            transition={reducedMotion ? { duration: 0.12 } : SPRINGS.snappy}
            className={cn(
              'relative z-10 h-full w-full glass-raised flex flex-col focus:outline-none rounded-none',
              side === 'right'
                ? 'border-l border-white/20'
                : 'border-r border-white/20',
              widthClassName,
              className
            )}
          >
            <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-white/15">
              <div className="min-w-0">
                {title && (
                  <h2 className="text-lg font-bold text-[#F4F3EE] tracking-tight truncate">
                    {title}
                  </h2>
                )}
                {subtitle && (
                  <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.12em] text-zinc-400 truncate">
                    {subtitle}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close drawer"
                className="inline-flex h-8 w-8 items-center justify-center rounded-none border border-white/15 text-zinc-400 hover:bg-[#F4F3EE] hover:text-[#08090B] hover:border-[#F4F3EE] active:scale-95 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E5BFF] shrink-0 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>

            {footer && (
              <div className="px-6 py-4 border-t border-white/15 bg-[#08090B]">
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
};
