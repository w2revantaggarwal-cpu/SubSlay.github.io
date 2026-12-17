import React, { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { cn } from '@/src/lib/cn';
import { DURATIONS, SPRINGS } from '@/src/lib/motion';
import { isTopOverlay, pushOverlay, removeOverlay } from '@/src/lib/overlayStack';
import { useBodyScrollLock, useFocusTrap, useReducedMotion } from '@/src/hooks';

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  preventClose?: boolean;
  hideCloseButton?: boolean;
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
  full: 'max-w-[calc(100vw-2rem)] sm:max-w-5xl',
} as const;

export const Modal: React.FC<ModalProps> = ({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'md',
  preventClose = false,
  hideCloseButton = false,
  className,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const overlayIdRef = useRef<symbol>(Symbol('modal'));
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
    if (!preventClose && isTopOverlay(overlayIdRef.current)) {
      onClose();
    }
  };

  useBodyScrollLock(open);
  useFocusTrap(containerRef, open, handleEscape);

  if (typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : DURATIONS.short }}
            onClick={() => {
              if (!preventClose && isTopOverlay(overlayIdRef.current)) onClose();
            }}
            className="fixed inset-0 bg-[#050608]/82 backdrop-blur-md"
            aria-hidden="true"
          />

          <motion.div
            ref={containerRef}
            tabIndex={-1}
            initial={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 20, scale: 0.96 }
            }
            animate={
              reducedMotion
                ? { opacity: 1 }
                : { opacity: 1, y: 0, scale: 1 }
            }
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 12, scale: 0.97 }
            }
            transition={reducedMotion ? { duration: 0.12 } : SPRINGS.snappy}
            className={cn(
              'relative z-10 w-full rounded-none glass-raised overflow-hidden focus:outline-none',
              'flex flex-col max-h-[90vh]',
              SIZE_CLASSES[size],
              className
            )}
          >
            {(title || !hideCloseButton) && (
              <div className="flex items-start justify-between gap-4 px-6 pt-5 pb-4 border-b border-white/15">
                <div className="min-w-0">
                  {title && (
                    <h2 className="text-lg font-bold text-[#F4F3EE] tracking-tight">
                      {title}
                    </h2>
                  )}
                  {description && (
                    <p className="mt-1 text-xs text-zinc-400">{description}</p>
                  )}
                </div>

                {!hideCloseButton && (
                  <button
                    type="button"
                    disabled={preventClose}
                    onClick={onClose}
                    aria-label="Close modal"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-none border border-white/15 text-zinc-400 hover:bg-[#F4F3EE] hover:text-[#08090B] hover:border-[#F4F3EE] active:scale-95 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E5BFF] disabled:opacity-40 disabled:pointer-events-none shrink-0 cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            )}

            <div className="overflow-y-auto px-6 py-5 flex-1">{children}</div>

            {footer && (
              <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-white/15 bg-[#08090B]">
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
