import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Radar, ShieldAlert, Sparkles } from 'lucide-react';
import type { Subscription } from '@/src/types/subscription';
import { useSubSlayerStore } from '@/src/store/useSubSlayerStore';
import { useReducedMotion } from '@/src/hooks';
import { formatCurrency } from '@/src/utils/currency';
import { showAppToast } from '@/src/utils/toast';
import { soundEngine } from '@/src/utils/sound';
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
  const subscriptions = useSubSlayerStore((s) => s.subscriptions);
  const currency = useSubSlayerStore((s) => s.settings.currency);
  const reducedMotion = useReducedMotion();

  const existingFlaggedVampires = subscriptions.filter(
    (sub) => (sub.status === 'active' || sub.status === 'trial') && sub.isVampire
  );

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
        soundEngine.playClick();
      }, ms);
      timersRef.current.push(id);
    });

    const finishId = window.setTimeout(() => {
      const found = runVampireScan();
      setDiscovered(found);
      setPhase('results');
      soundEngine.playPing();

      if (found.length > 0) {
        if (!reducedMotion && !confettiFiredRef.current) {
          confettiFiredRef.current = true;
          confetti({
            particleCount: 55,
            spread: 68,
            origin: { y: 0.55 },
            colors: ['#FF453A', '#3B6EFF', '#10D48E', '#38BDF8'],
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
              <div className="absolute inset-0 rounded-full border border-[#3B6EFF]/30 bg-[#111318]/80" />
              <div className="absolute inset-6 rounded-full border border-white/10" />
              <div className="absolute inset-12 rounded-full border border-white/10" />

              {!reducedMotion && (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
                  className="absolute inset-0 rounded-full"
                  style={{
                    background:
                      'conic-gradient(from 0deg, rgba(255,69,58,0.42) 0deg, rgba(59,110,255,0.18) 55deg, transparent 90deg)',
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
                    className="absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#FF453A] shadow-[0_0_12px_rgba(255,69,58,0.9)] ring-4 ring-[#FF453A]/25"
                  />
                );
              })}

              <motion.div
                animate={reducedMotion ? undefined : { scale: [1, 1.06, 1] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
                className="relative z-10 flex h-16 w-16 items-center justify-center rounded-none bg-[#08090B] border border-white/25 text-[#FF8C7A] shadow-xl"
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
                    className={`border px-4 py-3 flex items-center gap-3 transition-colors ${
                      done
                        ? 'border-[#10D48E]/50 bg-[#10D48E]/10'
                        : active
                          ? 'border-[#1E5BFF]/65 bg-[#1E5BFF]/12'
                          : 'border-white/15 bg-[#08090B] opacity-55'
                    }`}
                  >
                    <div
                      className={`flex h-6 w-6 items-center justify-center rounded-none border shrink-0 ${
                        done
                          ? 'bg-[#10D48E] border-[#10D48E] text-[#05140E]'
                          : active
                            ? 'border-[#1E5BFF] text-[#8BAEFF]'
                            : 'border-white/20 text-zinc-500'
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
                            strokeLinecap="square"
                            strokeLinejoin="miter"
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
                    <span className="text-sm font-medium text-[#F4F3EE]">{label}</span>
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
              <div className="space-y-4">
                <div className="border border-white/15 bg-[#08090B] rounded-none p-6 text-center">
                  <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-none bg-[#10D48E]/15 border border-[#10D48E]/40 text-[#3CE5A7]">
                    <Sparkles className="h-6 w-6" />
                  </div>
                  <h3 className="text-base font-bold text-[#F4F3EE]">
                    No new vampire subscriptions found
                  </h3>
                  <p className="mt-1.5 text-sm text-zinc-400">
                    {existingFlaggedVampires.length > 0
                      ? `All recurring authorizations are already tracked — ${existingFlaggedVampires.length} flagged vampire${existingFlaggedVampires.length === 1 ? '' : 's'} remain active in your ledger below.`
                      : 'Every recurring charge in your ledger is healthy and accounted for.'}
                  </p>
                </div>

                {existingFlaggedVampires.length > 0 && (
                  <div className="space-y-2.5">
                    <p className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-zinc-400 px-1">
                      Active Flagged Vampires ({existingFlaggedVampires.length})
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {existingFlaggedVampires.map((sub) => (
                        <div
                          key={sub.id}
                          className="glass-panel rounded-none p-4 flex flex-col justify-between gap-4 border-[#D9381E]/50"
                        >
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <h4 className="text-base font-bold text-[#F4F3EE] truncate">{sub.name}</h4>
                              <Badge variant="crimson" icon={<ShieldAlert className="h-3 w-3" />}>
                                Flagged
                              </Badge>
                            </div>
                            <p className="mt-1 font-mono tabular-nums text-xl font-bold text-[#FF8C7A]">
                              {formatCurrency(sub.cost, currency)}
                              <span className="text-xs font-normal text-zinc-400">
                                {' '}
                                / {sub.billingCycle}
                              </span>
                            </p>
                            <ul className="mt-3 space-y-1 text-xs text-zinc-300">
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
                  </div>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {discovered.map((sub) => (
                  <div
                    key={sub.id}
                    className="glass-panel rounded-none p-4 flex flex-col justify-between gap-4 border-[#D9381E]/50"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-base font-bold text-[#F4F3EE]">{sub.name}</h4>
                        <Badge variant="crimson" icon={<ShieldAlert className="h-3 w-3" />}>
                          Vampire
                        </Badge>
                      </div>
                      <p className="mt-1 font-mono tabular-nums text-xl font-bold text-[#FF8C7A]">
                        {formatCurrency(sub.cost, currency)}
                        <span className="text-xs font-normal text-zinc-400"> / mo</span>
                      </p>
                      <ul className="mt-3 space-y-1 text-xs text-zinc-300">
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
