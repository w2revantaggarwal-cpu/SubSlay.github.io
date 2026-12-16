import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Radar, ShieldAlert, Sparkles } from 'lucide-react';
import type { Subscription } from '@/src/types/subscription';
import { useSubSlayerStore } from '@/src/store/useSubSlayerStore';
import { useReducedMotion } from '@/src/hooks';
import { formatCurrency } from '@/src/utils/currency';
import { showAppToast } from '@/src/utils/toast';
import { Badge, Button, Modal } from '@/src/components/ui';

interface ScanVampiresModalProps {
  open: boolean;
  onClose: () => void;
  onReviewSubscription?: (sub: Subscription) => void;
}

const SCAN_STEPS = [
  'Scanning recurring card & UPI authorizations',
  'Cross-checking 90-day app activity signals',
  'Comparing renewal prices against baseline',
  'Compiling vampire threat report',
];

export const ScanVampiresModal: React.FC<ScanVampiresModalProps> = ({
  open,
  onClose,
  onReviewSubscription,
}) => {
  const runVampireScan = useSubSlayerStore((s) => s.runVampireScan);
  const currency = useSubSlayerStore((s) => s.settings.currency);
  const reducedMotion = useReducedMotion();

  const [phase, setPhase] = useState<'scanning' | 'results'>('scanning');
  const [completedSteps, setCompletedSteps] = useState(0);
  const [discovered, setDiscovered] = useState<Subscription[]>([]);
  const timersRef = useRef<number[]>([]);
  const confettiFiredRef = useRef(false);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    if (!open) {
      clearTimers();
      return;
    }

    setPhase('scanning');
    setCompletedSteps(0);
    setDiscovered([]);
    confettiFiredRef.current = false;

    const stepDelays = [950, 1900, 2900, 3900];
    stepDelays.forEach((ms, index) => {
      const id = window.setTimeout(() => {
        setCompletedSteps(index + 1);
      }, ms);
      timersRef.current.push(id);
    });

    const finishId = window.setTimeout(() => {
      const found = runVampireScan();
      setDiscovered(found);
      setPhase('results');

      if (found.length > 0) {
        if (!reducedMotion && !confettiFiredRef.current) {
          confettiFiredRef.current = true;
          confetti({
            particleCount: 55,
            spread: 68,
            origin: { y: 0.55 },
            colors: ['#FF2D55', '#7C3AED', '#10B981', '#22D3EE'],
          });
        }
        showAppToast(`Found ${found.length} hidden vampire subscriptions`, 'error');
      } else {
        showAppToast('Scan complete — no new vampires found', 'success');
      }
    }, 4150);

    timersRef.current.push(finishId);

    return () => {
      clearTimers();
    };
  }, [open, runVampireScan, reducedMotion]);

  const handleClose = () => {
    clearTimers();
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      size="full"
      title={phase === 'scanning' ? 'Scanning for Vampire Subscriptions' : 'Vampire Scan Complete'}
      description={
        phase === 'scanning'
          ? 'Auditing silent renewals, dormant accounts, and stealth price increases.'
          : discovered.length > 0
            ? `Discovered ${discovered.length} unmonitored subscriptions draining your account.`
            : 'Your ledger is clean — zero new hidden charges detected.'
      }
      footer={
        phase === 'results' ? (
          <Button variant="primary" onClick={handleClose}>
            Done
          </Button>
        ) : (
          <Button variant="ghost" onClick={handleClose}>
            Cancel Scan
          </Button>
        )
      }
    >
      <AnimatePresence mode="wait">
        {phase === 'scanning' ? (
          <motion.div
            key="scanning"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="py-6 flex flex-col lg:flex-row items-center justify-center gap-10"
          >
            {/* Radar Sweep SVG */}
            <div className="relative h-56 w-56 flex items-center justify-center shrink-0">
              <div className="absolute inset-0 rounded-full border border-[#7C3AED]/30 bg-[#0B1020]/80" />
              <div className="absolute inset-6 rounded-full border border-white/10" />
              <div className="absolute inset-12 rounded-full border border-white/10" />

              {!reducedMotion && (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
                  className="absolute inset-0 rounded-full"
                  style={{
                    background:
                      'conic-gradient(from 0deg, rgba(255,45,85,0.42) 0deg, rgba(124,58,237,0.18) 55deg, transparent 90deg)',
                  }}
                />
              )}

              {/* Sequential Radar Target Blips */}
              {[
                { top: '22%', left: '68%', step: 1 },
                { top: '68%', left: '72%', step: 2 },
                { top: '70%', left: '24%', step: 3 },
                { top: '26%', left: '28%', step: 4 },
              ].map((blip) => {
                const visible = completedSteps >= blip.step;
                return (
                  <motion.span
                    key={blip.step}
                    aria-hidden="true"
                    initial={{ scale: 0, opacity: 0 }}
                    animate={
                      visible
                        ? { scale: [0.6, 1.35, 1], opacity: 1 }
                        : { scale: 0, opacity: 0 }
                    }
                    transition={{ duration: reducedMotion ? 0 : 0.35 }}
                    style={{ top: blip.top, left: blip.left }}
                    className="absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#FF2D55] shadow-[0_0_12px_rgba(255,45,85,0.9)] ring-4 ring-[#FF2D55]/25"
                  />
                );
              })}

              <motion.div
                animate={reducedMotion ? undefined : { scale: [1, 1.06, 1] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
                className="relative z-10 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#121A33] border border-white/15 text-[#FF6B86] shadow-xl"
              >
                <Radar className="h-8 w-8" />
              </motion.div>
            </div>

            {/* Sequential Steps with SVG Path-Drawing Checkmarks */}
            <div className="w-full max-w-md space-y-3">
              {SCAN_STEPS.map((label, idx) => {
                const done = completedSteps > idx;
                const active = completedSteps === idx;
                return (
                  <div
                    key={label}
                    className={`glass-panel rounded-xl px-4 py-3 flex items-center gap-3 transition-colors ${
                      done
                        ? 'border-[#10B981]/35 bg-[#10B981]/10'
                        : active
                          ? 'border-[#7C3AED]/45 bg-[#7C3AED]/10'
                          : 'opacity-55'
                    }`}
                  >
                    <div
                      className={`flex h-6 w-6 items-center justify-center rounded-full border shrink-0 ${
                        done
                          ? 'bg-[#10B981] border-[#10B981] text-[#05140E]'
                          : active
                            ? 'border-[#7C3AED] text-[#A78BFA]'
                            : 'border-white/15 text-slate-500'
                      }`}
                    >
                      {done ? (
                        <svg
                          viewBox="0 0 16 16"
                          className="h-3.5 w-3.5"
                          fill="none"
                          aria-hidden="true"
                        >
                          <motion.path
                            d="M3.2 8.4L6.6 11.8L12.8 4.4"
                            stroke="currentColor"
                            strokeWidth="2.3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            initial={reducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: reducedMotion ? 0 : 0.32, ease: 'easeOut' }}
                          />
                        </svg>
                      ) : (
                        <span className="text-[11px] font-mono tabular-nums">
                          {idx + 1}
                        </span>
                      )}
                    </div>
                    <span className="text-sm font-medium text-slate-100">{label}</span>
                  </div>
                );
              })}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="results"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="py-2 space-y-4"
          >
            {discovered.length === 0 ? (
              <div className="glass-panel rounded-2xl p-8 text-center">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#10B981]/15 border border-[#10B981]/30 text-[#34D399]">
                  <Sparkles className="h-6 w-6" />
                </div>
                <h3 className="text-base font-semibold text-white">
                  No new vampire subscriptions found
                </h3>
                <p className="mt-1.5 text-sm text-slate-400">
                  Every recurring charge from your previous scan is already tracked in SubSlayer.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {discovered.map((sub) => (
                  <div
                    key={sub.id}
                    className="glass-panel rounded-2xl p-4 flex flex-col justify-between gap-4 border-[#FF2D55]/30"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-base font-semibold text-white">{sub.name}</h4>
                        <Badge variant="crimson" icon={<ShieldAlert className="h-3 w-3" />}>
                          Vampire
                        </Badge>
                      </div>
                      <p className="mt-1 font-mono tabular-nums text-xl font-bold text-[#FF6B86]">
                        {formatCurrency(sub.cost, currency)}
                        <span className="text-xs font-normal text-slate-400"> / mo</span>
                      </p>
                      <ul className="mt-3 space-y-1 text-xs text-slate-300">
                        {sub.vampireReasons.map((r) => (
                          <li key={r}>· {r}</li>
                        ))}
                      </ul>
                    </div>

                    {onReviewSubscription && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          handleClose();
                          onReviewSubscription(sub);
                        }}
                      >
                        Review & Slay
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </Modal>
  );
};
