import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Flame,
  Layers,
  PiggyBank,
  ShieldAlert,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { useDebounce, useReducedMotion } from '@/src/hooks';
import { showAppToast } from '@/src/utils/toast';
import { SubSlayerLogo } from '@/src/components/SubSlayerLogo';
import {
  Badge,
  Button,
  Card,
  Drawer,
  EmptyState,
  ErrorBoundary,
  Input,
  Modal,
  ProgressRing,
  Select,
  Skeleton,
  StatCard,
  Tabs,
  Toggle,
  Tooltip,
} from '@/src/components/ui';

interface SandboxPageProps {
  onBackToLanding: () => void;
  onLaunchApp: () => void;
}

const CrashProbe: React.FC = () => (
  <p className="text-xs text-slate-300">
    Component tree is healthy. Trigger a simulated state to inspect recovery.
  </p>
);

export const SandboxPage: React.FC<SandboxPageProps> = ({
  onBackToLanding,
  onLaunchApp,
}) => {
  const reducedMotion = useReducedMotion();

  const [sandboxTab, setSandboxTab] = useState('all');
  const [toggleChecked, setToggleChecked] = useState(true);
  const [ringValue, setRingValue] = useState(64);
  const [countTarget, setCountTarget] = useState(12480);
  const [searchText, setSearchText] = useState('');
  const debouncedText = useDebounce(searchText, 300);
  const [selectValue, setSelectValue] = useState('inr');
  const [modalOpen, setModalOpen] = useState(false);
  const [stackedModalOpen, setStackedModalOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [crashProbe, setCrashProbe] = useState(false);

  const showSection = (section: string) =>
    sandboxTab === 'all' || sandboxTab === section;

  return (
    <div className="relative z-10 min-h-screen text-[#F4F3EE]">
      <header className="sticky top-0 z-30 h-16 border-b border-white/15 bg-black/95 px-4 sm:px-6">
        <div className="mx-auto max-w-6xl h-full flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Button
              size="sm"
              variant="ghost"
              leftIcon={<ArrowLeft className="h-4 w-4" />}
              onClick={onBackToLanding}
            >
              Landing
            </Button>
            <div className="flex items-center gap-2.5">
              <SubSlayerLogo size="sm" showWordmark={false} />
              <Terminal className="h-4 w-4 text-[#38BDF8]" />
              <span className="font-[var(--ss-font-display)] text-sm sm:text-base font-bold text-[#F4F3EE]">
                SubSlayer UI Primitive Sandbox
              </span>
            </div>
          </div>

          <Button
            size="sm"
            variant="bone"
            magnetic
            rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
            onClick={onLaunchApp}
          >
            Open App
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 sm:px-6 py-8 space-y-8">
        <div className="flex items-center gap-4">
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#38BDF8] whitespace-nowrap">
            05 · Component Lab
          </span>
          <div className="flex-1 h-px bg-white/15" />
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-400">
            Reduced Motion: {reducedMotion ? 'Active' : 'Off'}
          </span>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="font-[var(--ss-font-display)] text-2xl sm:text-4xl font-extrabold text-[#F4F3EE] tracking-tight">
              Design System & Hook Testbed
            </h1>
            <p className="mt-1 text-sm text-zinc-400">
              Interactive verification of all 15 UI primitives and 7 custom hooks.
            </p>
          </div>

          <Tabs
            layoutIdPrefix="sandbox"
            activeTab={sandboxTab}
            onChange={setSandboxTab}
            className="w-fit max-w-full overflow-x-auto"
            items={[
              { id: 'all', label: 'All', count: 15 },
              { id: 'controls', label: 'Controls' },
              { id: 'overlays', label: 'Overlays' },
              { id: 'data', label: 'Metrics' },
            ]}
          />
        </div>

        {/* Inputs & Actions */}
        {showSection('controls') && (
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <Card className="space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#F4F3EE]">
                  Buttons, Ripple, Magnetic & Badges
                </h2>
                <Badge variant="violet">useRipple + useMagnetic</Badge>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <Button
                  variant="primary"
                  magnetic
                  onClick={() => showAppToast('Primary magnetic ripple clicked', 'success')}
                >
                  Magnetic Primary
                </Button>
                <Button
                  variant="danger"
                  onClick={() => showAppToast('Danger action triggered', 'error')}
                >
                  Danger Ripple
                </Button>
                <Button variant="emerald">Emerald CTA</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="outline">Outline</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="primary" loading>
                  Loading
                </Button>
              </div>

              <div className="flex flex-wrap gap-2 pt-3 border-t border-white/12">
                <Badge variant="neutral">Neutral</Badge>
                <Badge variant="crimson" icon={<Flame className="h-3 w-3" />}>
                  Crimson
                </Badge>
                <Badge variant="emerald">Emerald</Badge>
                <Badge variant="violet">Violet</Badge>
                <Badge variant="amber">Amber</Badge>
                <Badge variant="cyan">Cyan</Badge>
                <Badge variant="magenta">Magenta</Badge>
              </div>
            </Card>

            <Card className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#F4F3EE]">
                  Input, Select, Toggle & useDebounce
                </h2>
                <Badge variant="cyan">300ms debounce</Badge>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  label="Debounced Input"
                  placeholder="Type to test debounce..."
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  helperText={`Debounced: "${debouncedText || '—'}"`}
                />
                <Select
                  label="Currency Select"
                  value={selectValue}
                  onChange={(e) => setSelectValue(e.target.value)}
                  options={[
                    { value: 'inr', label: 'INR (₹)' },
                    { value: 'usd', label: 'USD ($)' },
                    { value: 'eur', label: 'EUR (€)' },
                  ]}
                />
              </div>

              <Input
                label="Error State Validation"
                value="Past billing date"
                readOnly
                error="Next billing date cannot be in the past"
              />

              <Toggle
                checked={toggleChecked}
                onChange={setToggleChecked}
                label="Spring Toggle Switch"
                description="Bouncy spring thumb with accessible switch semantics."
              />
            </Card>
          </section>
        )}

        {/* Overlays & Focus Trap */}
        {showSection('overlays') && (
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <Card className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#F4F3EE]">
                  Modal, Drawer, Focus Trap & Overlay Stack
                </h2>
                <Badge variant="amber">useFocusTrap + ScrollLock</Badge>
              </div>
              <p className="text-sm text-white/55">
                Open the Drawer and launch a nested Modal inside it to confirm Escape closes only the topmost overlay and restores focus cleanly.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <Button variant="primary" onClick={() => setModalOpen(true)}>
                  Open Spring Modal
                </Button>
                <Button variant="secondary" onClick={() => setDrawerOpen(true)}>
                  Open Slide Drawer
                </Button>
                <Tooltip content="Accessible hover & focus tooltip">
                  <Button variant="outline" leftIcon={<Bell className="h-4 w-4" />}>
                    Hover or Focus Tooltip
                  </Button>
                </Tooltip>
              </div>
            </Card>

            <Card className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#F4F3EE]">
                  Skeleton & EmptyState
                </h2>
                <Badge variant="magenta">Loading & Zero State</Badge>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Skeleton variant="text" />
                <Skeleton variant="rect" />
                <Skeleton variant="circle" />
              </div>

              <EmptyState
                icon={<Layers className="h-6 w-6" />}
                title="EmptyState Primitive"
                description="Floating icon motion with optional pulsing primary action."
                actionLabel="Trigger Toast"
                pulseAction
                onAction={() => showAppToast('EmptyState CTA fired', 'info')}
                className="py-6"
              />
            </Card>
          </section>
        )}

        {/* Metrics & Resilience */}
        {showSection('data') && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <Card className="lg:col-span-4 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#F4F3EE]">
                  ProgressRing Severity
                </h2>
                <span className="font-mono tabular-nums text-xs text-white/55">
                  {ringValue}/100
                </span>
              </div>

              <div className="flex justify-center py-2">
                <ProgressRing
                  value={ringValue}
                  max={100}
                  interpolateSeverity
                  label="Risk Index"
                  sublabel="Green → Amber → Red"
                />
              </div>

              <div className="flex items-center justify-center gap-2">
                <Button size="sm" variant="secondary" onClick={() => setRingValue(0)}>
                  Zero Guard (0)
                </Button>
                <Button size="sm" variant="secondary" onClick={() => setRingValue(45)}>
                  Mid (45)
                </Button>
                <Button size="sm" variant="danger" onClick={() => setRingValue(88)}>
                  High (88)
                </Button>
              </div>
            </Card>

            <div className="lg:col-span-4 space-y-4">
              <StatCard
                label="useCountUp Animated Metric"
                value={countTarget}
                formatter={(v) => `₹${Math.round(v).toLocaleString('en-IN')}`}
                sublabel="JetBrains Mono tabular-nums"
                icon={<PiggyBank className="h-4 w-4" />}
                tone="emerald"
              />

              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="emerald"
                  onClick={() => setCountTarget((n) => n + 2400)}
                >
                  +₹2,400
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setCountTarget(12480)}
                >
                  Reset Counter
                </Button>
              </div>
            </div>

            <Card className="lg:col-span-4 space-y-4">
              <div className="flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-[#D9381E]" />
                <h2 className="text-base font-bold text-[#F4F3EE]">ErrorBoundary</h2>
              </div>

              <ErrorBoundary
                simulatedError={
                  crashProbe ? 'Simulated render exception inside ErrorBoundary test.' : null
                }
                onRetry={() => setCrashProbe(false)}
                onResetData={() => setCrashProbe(false)}
                disableReloadOnReset
              >
                <CrashProbe />
              </ErrorBoundary>

              <Button
                size="sm"
                variant="danger"
                onClick={() => setCrashProbe(true)}
              >
                Simulate Render Crash
              </Button>
            </Card>
          </section>
        )}
      </main>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Spring Modal Primitive"
        description="Focus is trapped inside and Escape restores focus to the trigger button."
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Close
            </Button>
            <Button
              variant="primary"
              leftIcon={<Sparkles className="h-4 w-4" />}
              onClick={() => setModalOpen(false)}
            >
              Confirm
            </Button>
          </>
        }
      >
        <Input label="Keyboard focus test" placeholder="Tab cycles inside modal..." />
      </Modal>

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Slide Drawer Primitive"
        subtitle="Test nested modal Escape isolation"
      >
        <div className="space-y-4">
          <p className="text-sm text-white/70">
            Open the stacked modal below, then press Escape. Only the stacked modal closes, leaving this drawer open.
          </p>
          <Button variant="primary" onClick={() => setStackedModalOpen(true)}>
            Open Stacked Modal
          </Button>
        </div>
      </Drawer>

      <Modal
        open={stackedModalOpen}
        onClose={() => setStackedModalOpen(false)}
        title="Topmost Stacked Modal"
        size="sm"
        footer={
          <Button variant="primary" onClick={() => setStackedModalOpen(false)}>
            Close Topmost
          </Button>
        }
      >
        <p className="text-sm text-white/70">
          Press Escape now — only this modal closes while the underlying drawer stays open.
        </p>
      </Modal>
    </div>
  );
};
