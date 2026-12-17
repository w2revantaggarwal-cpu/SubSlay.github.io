import React from 'react';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Info, RotateCcw, X } from 'lucide-react';
import { Button } from '@/src/components/ui/Button';

type ToastTone = 'success' | 'error' | 'info';

export function showAppToast(
  message: string,
  tone: ToastTone = 'success',
  duration = 3600
): string {
  return toast.custom(
    (t) => {
      const Icon =
        tone === 'success'
          ? CheckCircle2
          : tone === 'error'
            ? AlertCircle
            : Info;
      const accentColor =
        tone === 'success'
          ? '#10D48E'
          : tone === 'error'
            ? '#D9381E'
            : '#1E5BFF';

      return (
        <motion.div
          initial={{ opacity: 0, y: 12, scale: 0.98 }}
          animate={{ opacity: t.visible ? 1 : 0, y: t.visible ? 0 : 8, scale: t.visible ? 1 : 0.98 }}
          transition={{ duration: 0.18 }}
          className="relative overflow-hidden bg-[#0B0C10] border border-white/20 rounded-none px-4 py-3 shadow-2xl max-w-sm w-full pointer-events-auto"
        >
          <div className="flex items-center gap-3">
            <Icon className="h-4 w-4 shrink-0" style={{ color: accentColor }} />
            <p className="text-sm font-medium text-[#F4F3EE] flex-1">{message}</p>
            <button
              type="button"
              onClick={() => toast.dismiss(t.id)}
              aria-label="Dismiss notification"
              className="text-white/50 hover:text-[#F4F3EE] hover:bg-white/10 transition-colors p-1 rounded-none cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <motion.div
            initial={{ scaleX: 1 }}
            animate={{ scaleX: 0 }}
            transition={{ duration: duration / 1000, ease: 'linear' }}
            style={{ backgroundColor: accentColor, transformOrigin: 'left center' }}
            className="absolute bottom-0 left-0 right-0 h-0.5"
          />
        </motion.div>
      );
    },
    { duration }
  );
}

export function showUndoSnackbar(
  message: string,
  onUndo: () => void,
  duration = 5500
): string {
  return toast.custom(
    (t) => {
      const radius = 9;
      const circumference = 2 * Math.PI * radius;

      return (
        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.98 }}
          animate={{ opacity: t.visible ? 1 : 0, y: t.visible ? 0 : 8, scale: t.visible ? 1 : 0.98 }}
          transition={{ duration: 0.18 }}
          className="relative overflow-hidden bg-[#0B0C10] border border-white/20 rounded-none px-4 py-3 shadow-2xl max-w-md w-full pointer-events-auto"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <svg width="24" height="24" viewBox="0 0 24 24" className="-rotate-90 shrink-0" aria-hidden="true">
                <circle
                  cx="12"
                  cy="12"
                  r={radius}
                  fill="none"
                  stroke="rgba(255,255,255,0.14)"
                  strokeWidth="2.5"
                />
                <motion.circle
                  cx="12"
                  cy="12"
                  r={radius}
                  fill="none"
                  stroke="#1E5BFF"
                  strokeWidth="2.5"
                  strokeLinecap="butt"
                  strokeDasharray={circumference}
                  initial={{ strokeDashoffset: 0 }}
                  animate={{ strokeDashoffset: circumference }}
                  transition={{ duration: duration / 1000, ease: 'linear' }}
                />
              </svg>
              <span className="text-sm font-medium text-[#F4F3EE] truncate">
                {message}
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <Button
                size="sm"
                variant="secondary"
                leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
                onClick={() => {
                  onUndo();
                  toast.dismiss(t.id);
                }}
              >
                Undo
              </Button>
              <button
                type="button"
                onClick={() => toast.dismiss(t.id)}
                aria-label="Dismiss undo snackbar"
                className="text-white/50 hover:text-[#F4F3EE] hover:bg-white/10 p-1 rounded-none transition-colors cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
          <motion.div
            initial={{ scaleX: 1 }}
            animate={{ scaleX: 0 }}
            transition={{ duration: duration / 1000, ease: 'linear' }}
            style={{ transformOrigin: 'left center' }}
            className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#1E5BFF]"
          />
        </motion.div>
      );
    },
    { duration }
  );
}
