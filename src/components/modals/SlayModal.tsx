import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { CheckCircle2, Loader2, ShieldAlert, Skull } from 'lucide-react';
import type { Subscription } from '@/src/types/subscription';
import { useSubSlayerStore } from '@/src/store/useSubSlayerStore';
import { useReducedMotion } from '@/src/hooks';
import { formatCurrency } from '@/src/utils/currency';
import { getMonthlyCostINR, getYearlyCostINR } from '@/src/utils/vampire';
import { showUndoSnackbar } from '@/src/utils/toast';
import { Badge, Button, Modal } from '@/src/components/ui';

interface SlayModalProps {
  subscription: Subscription | null;
  onClose: () => void;
  onViewSavings?: () => void;
}

type SlayStep = 'confirm' | 'reason' | 'processing' | 'success';

const SLAY_REASONS = [
  'Rarely or never used',
  'Too expensive after recent hike',
  'Switched to a free alternative',
  'Duplicate overlap with another plan',
];

export const SlayModal: React.FC<SlayModalProps> = ({
  subscription,
  onClose,
  onViewSavings,
}) => {
  const slaySubscription = useSubSlayerStore((s) => s.slaySubscription);
  const restoreSnapshot = useSubSlayerStore((s) => s.restoreSnapshot);
  const currency = useSubSlayerStore((s) => s.settings.currency);
  const reducedMotion = useReducedMotion();

  const [step, setStep] = useState<SlayStep>('confirm');
  const [selectedReason, setSelectedReason] = useState(SLAY_REASONS[0]);
  const [slainMonthly, setSlainMonthly] = useState(0);
  const [slainYearly, setSlainYearly] = useState(0);
  const [slainName, setSlainName] = useState('');

  const timerRef = useRef<number | null>(null);
  const processingLockRef = useRef(false);
  const confettiFiredRef = useRef(false);

  useEffect(() => {
    if (subscription) {
      setStep('confirm');
      setSelectedReason(SLAY_REASONS[0]);
      setSlainMonthly(getMonthlyCostINR(subscription.cost, subscription.billingCycle));
      setSlainYearly(getYearlyCostINR(subscription.cost, subscription.billingCycle));
      setSlainName(subscription.name);
      processingLockRef.current = false;
      confettiFiredRef.current = false;
    }
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [subscription]);

  const startProcessing = () => {
    if (!subscription || processingLockRef.current) return;
    processingLockRef.current = true;
    setStep('processing');

    const targetId = subscription.id;
    const targetName = subscription.name;

    timerRef.current = window.setTimeout(() => {
      const snapshot = slaySubscription(targetId, selectedReason);
      setStep('success');
      processingLockRef.current = false;

      if (!reducedMotion && !confettiFiredRef.current) {
        confettiFiredRef.current = true;
        confetti({
          particleCount: 70,
          spread: 75,
          origin: { y: 0.55 },
          colors: ['#10B981', '#FF2D55', '#22D3EE', '#7C3AED'],
        });
      }

      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        try {
          navigator.vibrate(45);
        } catch {
          // Guarded against environments blocking vibrate
        }
      }

      if (snapshot) {
        showUndoSnackbar(`Slain ${targetName}`, () => {
          restoreSnapshot(snapshot);
        });
      }
    }, 2900);
  };

  const isProcessing = step === 'processing';

  return (
    <Modal
      open={Boolean(subscription)}
      onClose={isProcessing ? () => undefined : onClose}
      preventClose={isProcessing}
      hideCloseButton={isProcessing}
      size="md"
      title={
        step === 'success'
          ? 'Subscription Slain'
          : step === 'processing'
            ? 'Executing Cancellation'
            : `Slay ${slainName}`
      }
    >
      <AnimatePresence mode="wait">
        {step === 'confirm' && subscription && (
          <motion.div
            key="confirm"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            className="space-y-4"
          >
            <div className="rounded-2xl bg-[#FF2D55]/10 border border-[#FF2D55]/25 p-4 flex items-start gap-3">
              <ShieldAlert className="h-5 w-5 text-[#FF6B86] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-white">
                  Stop recurring renewals for {subscription.name}
                </p>
                <p className="mt-1 text-xs text-slate-300">
                  Cancelling saves{' '}
                  <span className="font-mono tabular-nums font-semibold text-[#34D399]">
                    {formatCurrency(slainMonthly, currency)}/mo
                  </span>{' '}
                  and{' '}
                  <span className="font-mono tabular-nums font-semibold text-[#34D399]">
                    {formatCurrency(slainYearly, currency)}/yr
                  </span>
                  .
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <Button variant="ghost" onClick={onClose}>
                Keep Plan
              </Button>
              <Button
                variant="danger"
                leftIcon={<Skull className="h-4 w-4" />}
                onClick={() => setStep('reason')}
              >
                Continue to Slay
              </Button>
            </div>
          </motion.div>
        )}

        {step === 'reason' && subscription && (
          <motion.div
            key="reason"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            className="space-y-4"
          >
            <p className="text-sm text-slate-300">
              Why are you cancelling <span className="font-semibold text-white">{subscription.name}</span>?
            </p>

            <div className="space-y-2" role="radiogroup" aria-label="Cancellation reason">
              {SLAY_REASONS.map((reason) => {
                const checked = selectedReason === reason;
                return (
                  <label
                    key={reason}
                    className={`flex items-center gap-3 rounded-xl border px-4 py-3 cursor-pointer transition-colors ${
                      checked
                        ? 'bg-[#7C3AED]/15 border-[#7C3AED]/50 text-white'
                        : 'bg-[#0B1020]/70 border-white/10 text-slate-300 hover:border-white/20'
                    }`}
                  >
                    <input
                      type="radio"
                      name="slay-reason"
                      value={reason}
                      checked={checked}
                      onChange={() => setSelectedReason(reason)}
                      className="accent-[#7C3AED]"
                    />
                    <span className="text-sm">{reason}</span>
                  </label>
                );
              })}
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <Button variant="ghost" onClick={() => setStep('confirm')}>
                Back
              </Button>
              <Button
                variant="danger"
                leftIcon={<Skull className="h-4 w-4" />}
                onClick={startProcessing}
              >
                Confirm Slay
              </Button>
            </div>
          </motion.div>
        )}

        {step === 'processing' && (
          <motion.div
            key="processing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="py-8 flex flex-col items-center text-center space-y-4"
          >
            <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FF2D55]/15 border border-[#FF2D55]/30 text-[#FF6B86]">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>
            <div className="w-full max-w-xs space-y-2">
              <p className="text-base font-semibold text-white">
                Revoking renewal token for {slainName}...
              </p>
              <p className="text-xs text-slate-400">
                Updating ledger and calculating annual savings
              </p>
              <div className="h-1.5 w-full rounded-full bg-white/[0.08] overflow-hidden mt-3">
                <motion.div
                  initial={{ width: '0%' }}
                  animate={{ width: '100%' }}
                  transition={{ duration: reducedMotion ? 0 : 2.8, ease: 'easeInOut' }}
                  className="h-full rounded-full bg-gradient-to-r from-[#FF2D55] via-[#7C3AED] to-[#10B981]"
                />
              </div>
            </div>
            <div className="flex items-center gap-3 pt-2">
              <Button variant="ghost" disabled>
                Back
              </Button>
              <Button variant="danger" disabled loading>
                Executing Slay...
              </Button>
            </div>
          </motion.div>
        )}

        {step === 'success' && (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="py-4 flex flex-col items-center text-center space-y-4 relative overflow-hidden"
          >
            {/* Radial shockwave pulse */}
            {!reducedMotion && (
              <motion.span
                aria-hidden="true"
                initial={{ scale: 0.3, opacity: 0.7 }}
                animate={{ scale: 2.6, opacity: 0 }}
                transition={{ duration: 0.85, ease: 'easeOut' }}
                className="pointer-events-none absolute top-10 h-24 w-24 rounded-full border-2 border-[#10B981]"
              />
            )}

            <motion.div
              initial={reducedMotion ? undefined : { scale: 0.7, rotate: -10 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 420, damping: 18 }}
              className="relative z-10 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#10B981]/15 border border-[#10B981]/35 text-[#34D399]"
            >
              <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" aria-hidden="true">
                <motion.path
                  d="M5 13l4 4L19 7"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={reducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: reducedMotion ? 0 : 0.45, ease: 'easeOut' }}
                />
              </svg>
            </motion.div>

            <div className="relative z-10">
              <Badge variant="emerald" size="md">
                Annualized Savings Locked
              </Badge>
              <h3 className="mt-3 text-xl font-bold text-white">
                {slainName} has been slain
              </h3>
              <p className="mt-1 font-mono tabular-nums text-2xl font-bold text-[#34D399]">
                +{formatCurrency(slainYearly, currency)}/yr saved
              </p>
            </div>

            <div className="relative z-10 flex flex-wrap items-center justify-center gap-3">
              {onViewSavings && (
                <Button
                  variant="emerald"
                  onClick={() => {
                    onClose();
                    onViewSavings();
                  }}
                >
                  View Savings Ledger
                </Button>
              )}
              <Button variant="primary" onClick={onClose}>
                Back to Workspace
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Modal>
  );
};
