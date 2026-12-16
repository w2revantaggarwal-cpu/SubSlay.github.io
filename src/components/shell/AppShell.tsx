import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Subscription } from '@/src/types/subscription';
import { useSubSlayerStore } from '@/src/store/useSubSlayerStore';
import { useReducedMotion } from '@/src/hooks';
import { DURATIONS, EASINGS } from '@/src/lib/motion';
import { showAppToast, showUndoSnackbar } from '@/src/utils/toast';
import { Sidebar, type AppTab } from './Sidebar';
import { TopBar } from './TopBar';
import { MobileNav } from './MobileNav';
import { DashboardPage } from '@/src/pages/app/DashboardPage';
import { SubscriptionsPage } from '@/src/pages/app/SubscriptionsPage';
import { SavingsPage } from '@/src/pages/app/SavingsPage';
import { SettingsPage } from '@/src/pages/app/SettingsPage';
import { SubscriptionDrawer } from '@/src/components/modals/SubscriptionDrawer';
import { SubscriptionFormModal } from '@/src/components/modals/SubscriptionFormModal';
import { DeleteConfirmModal } from '@/src/components/modals/DeleteConfirmModal';
import { ScanVampiresModal } from '@/src/components/modals/ScanVampiresModal';
import { SlayModal } from '@/src/components/modals/SlayModal';
import { CommandPaletteModal } from '@/src/components/modals/CommandPaletteModal';

interface AppShellProps {
  onBackToLanding: () => void;
  onOpenSandbox: () => void;
}

export const AppShell: React.FC<AppShellProps> = ({
  onBackToLanding,
  onOpenSandbox,
}) => {
  const reducedMotion = useReducedMotion();

  const subscriptions = useSubSlayerStore((s) => s.subscriptions);
  const deleteSubscription = useSubSlayerStore((s) => s.deleteSubscription);
  const pauseSubscription = useSubSlayerStore((s) => s.pauseSubscription);
  const resumeSubscription = useSubSlayerStore((s) => s.resumeSubscription);
  const restoreSlainSubscription = useSubSlayerStore((s) => s.restoreSlainSubscription);
  const restoreSnapshot = useSubSlayerStore((s) => s.restoreSnapshot);

  const [activeTab, setActiveTab] = useState<AppTab>('dashboard');
  const [drawerSubId, setDrawerSubId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingSub, setEditingSub] = useState<Subscription | null>(null);
  const [slayingSub, setSlayingSub] = useState<Subscription | null>(null);
  const [deletingSub, setDeletingSub] = useState<Subscription | null>(null);
  const [scanOpen, setScanOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const drawerSub = drawerSubId
    ? subscriptions.find((s) => s.id === drawerSubId) ?? null
    : null;

  const openAddModal = () => {
    setEditingSub(null);
    setFormOpen(true);
  };

  const openEditModal = (sub: Subscription) => {
    setEditingSub(sub);
    setFormOpen(true);
  };

  const handleConfirmDelete = (sub: Subscription) => {
    const snap = deleteSubscription(sub.id);
    if (drawerSubId === sub.id) {
      setDrawerSubId(null);
    }
    if (snap) {
      showUndoSnackbar(`Deleted ${sub.name}`, () => restoreSnapshot(snap));
    }
  };

  const handlePauseFromDrawer = (sub: Subscription) => {
    const snap = pauseSubscription(sub.id);
    if (snap) {
      showUndoSnackbar(`Paused ${sub.name}`, () => restoreSnapshot(snap));
    }
  };

  const handleResumeFromDrawer = (sub: Subscription) => {
    const snap = resumeSubscription(sub.id);
    if (snap) {
      showUndoSnackbar(`Resumed ${sub.name}`, () => restoreSnapshot(snap));
    }
  };

  const handleRestoreFromDrawer = (sub: Subscription) => {
    restoreSlainSubscription(sub.id);
    showAppToast(`Restored ${sub.name} to active`, 'info');
  };

  return (
    <div className="relative z-10 min-h-screen flex">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenScan={() => setScanOpen(true)}
        onBackToLanding={onBackToLanding}
      />

      <div className="flex-1 md:pl-64 flex flex-col min-w-0">
        <TopBar
          activeTab={activeTab}
          onOpenScan={() => setScanOpen(true)}
          onOpenAdd={openAddModal}
          onOpenCommandPalette={() => setPaletteOpen(true)}
          onSelectTab={setActiveTab}
          onBackToLanding={onBackToLanding}
        />

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 pb-24 md:pb-10 max-w-7xl w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
              animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: DURATIONS.short, ease: EASINGS.decelerate }}
            >
              {activeTab === 'dashboard' && (
                <DashboardPage
                  onReviewSubscription={(sub) => setDrawerSubId(sub.id)}
                  onSlaySubscription={(sub) => setSlayingSub(sub)}
                  onOpenScan={() => setScanOpen(true)}
                  onNavigateTab={setActiveTab}
                />
              )}

              {activeTab === 'subscriptions' && (
                <SubscriptionsPage
                  onOpenAdd={openAddModal}
                  onEditSubscription={openEditModal}
                  onReviewSubscription={(sub) => setDrawerSubId(sub.id)}
                  onSlaySubscription={(sub) => setSlayingSub(sub)}
                  onDeleteSubscription={(sub) => setDeletingSub(sub)}
                />
              )}

              {activeTab === 'savings' && (
                <SavingsPage
                  onGoToSubscriptions={() => setActiveTab('subscriptions')}
                />
              )}

              {activeTab === 'settings' && (
                <SettingsPage onOpenSandbox={onOpenSandbox} />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <MobileNav activeTab={activeTab} onSelectTab={setActiveTab} />

      {/* Overlays & Flows */}
      <SubscriptionDrawer
        subscription={drawerSub}
        onClose={() => setDrawerSubId(null)}
        onEdit={(sub) => openEditModal(sub)}
        onSlay={(sub) => setSlayingSub(sub)}
        onDelete={(sub) => setDeletingSub(sub)}
        onPause={handlePauseFromDrawer}
        onResume={handleResumeFromDrawer}
        onRestore={handleRestoreFromDrawer}
      />

      <SubscriptionFormModal
        open={formOpen}
        editingSubscription={editingSub}
        onClose={() => setFormOpen(false)}
      />

      <DeleteConfirmModal
        subscription={deletingSub}
        onClose={() => setDeletingSub(null)}
        onConfirmDelete={handleConfirmDelete}
      />

      <ScanVampiresModal
        open={scanOpen}
        onClose={() => setScanOpen(false)}
        onReviewSubscription={(sub) => {
          setActiveTab('subscriptions');
          setDrawerSubId(sub.id);
        }}
      />

      <SlayModal
        subscription={slayingSub}
        onClose={() => setSlayingSub(null)}
        onViewSavings={() => setActiveTab('savings')}
      />

      <CommandPaletteModal
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onNavigateTab={setActiveTab}
        onOpenScan={() => setScanOpen(true)}
        onOpenAdd={openAddModal}
        onOpenSandbox={onOpenSandbox}
        onReviewSubscription={(sub) => setDrawerSubId(sub.id)}
      />
    </div>
  );
};
