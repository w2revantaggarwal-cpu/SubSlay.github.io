import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import { AuroraBackground } from '@/src/components/AuroraBackground';
import { ErrorBoundary } from '@/src/components/ui';
import { AppShell } from '@/src/components/shell/AppShell';
import { LandingPage } from '@/src/pages/LandingPage';
import { SandboxPage } from '@/src/pages/SandboxPage';
import { useSubSlayerStore } from '@/src/store/useSubSlayerStore';
import { useReducedMotion } from '@/src/hooks';
import { DURATIONS, EASINGS } from '@/src/lib/motion';
import { showAppToast } from '@/src/utils/toast';

function getInitialView(): 'landing' | 'app' | 'sandbox' {
  if (typeof window === 'undefined') return 'landing';
  const params = new URLSearchParams(window.location.search);
  const requested = params.get('view');
  if (requested === 'app' || params.get('autostart') === '1') return 'app';
  if (requested === 'sandbox') return 'sandbox';
  return 'landing';
}

export default function App() {
  const [view, setView] = useState<'landing' | 'app' | 'sandbox'>(getInitialView);
  const resetAllData = useSubSlayerStore((s) => s.resetAllData);
  const reducedMotion = useReducedMotion();

  return (
    <ErrorBoundary onResetData={resetAllData}>
      <div className={view === 'landing' ? 'relative min-h-screen bg-black text-[#F4F3EE]' : 'relative min-h-screen bg-[#08090B] text-[#F5F5F0]'}>
        {view !== 'landing' && <AuroraBackground />}

        <AnimatePresence mode="wait">
          {view === 'landing' && (
            <motion.div
              key="landing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: DURATIONS.short, ease: EASINGS.decelerate }}
            >
              <LandingPage
                onLaunchApp={(plan) => {
                  window.scrollTo({ top: 0 });
                  setView('app');
                  if (plan === 'plus') {
                    showAppToast('Workspace ready · SubSlayer Plus 14-day preview active', 'success');
                  } else if (plan === 'pro') {
                    showAppToast('Workspace ready · SubSlayer Pro Household active', 'success');
                  } else if (plan === 'free') {
                    showAppToast('Workspace ready · Free Starter Ledger active', 'info');
                  }
                }}
                onOpenSandbox={() => {
                  window.scrollTo({ top: 0 });
                  setView('sandbox');
                }}
              />
            </motion.div>
          )}

          {view === 'app' && (
            <motion.div
              key="app"
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: DURATIONS.short, ease: EASINGS.decelerate }}
            >
              <AppShell
                onBackToLanding={() => setView('landing')}
                onOpenSandbox={() => {
                  window.scrollTo({ top: 0 });
                  setView('sandbox');
                }}
              />
            </motion.div>
          )}

          {view === 'sandbox' && (
            <motion.div
              key="sandbox"
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: DURATIONS.short, ease: EASINGS.decelerate }}
            >
              <SandboxPage
                onBackToLanding={() => {
                  window.scrollTo({ top: 0 });
                  setView('landing');
                }}
                onLaunchApp={() => {
                  window.scrollTo({ top: 0 });
                  setView('app');
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>

        <Toaster
          position="bottom-right"
          gutter={10}
          containerStyle={{ bottom: 24, right: 24, zIndex: 60 }}
        />
      </div>
    </ErrorBoundary>
  );
}
