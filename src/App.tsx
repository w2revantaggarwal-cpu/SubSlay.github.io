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

function resolveInitialView(): 'landing' | 'app' | 'sandbox' {
  if (typeof window === 'undefined') return 'landing';
  const params = new URLSearchParams(window.location.search);
  if (params.get('autostart') === '1' || params.get('view') === 'app') {
    return 'app';
  }
  if (params.get('view') === 'sandbox') {
    return 'sandbox';
  }
  return 'landing';
}

export default function App() {
  const [view, setView] = useState<'landing' | 'app' | 'sandbox'>(resolveInitialView);
  const resetAllData = useSubSlayerStore((s) => s.resetAllData);
  const reducedMotion = useReducedMotion();

  return (
    <ErrorBoundary onResetData={resetAllData}>
      <div className="relative min-h-screen bg-[#070A14] text-slate-100">
        <AuroraBackground />

        <AnimatePresence mode="wait">
          {view === 'landing' && (
            <motion.div
              key="landing"
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: DURATIONS.short, ease: EASINGS.decelerate }}
            >
              <LandingPage
                onLaunchApp={() => {
                  window.scrollTo({ top: 0 });
                  setView('app');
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
