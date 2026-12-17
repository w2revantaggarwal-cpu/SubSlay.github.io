import React, { useEffect, useState } from 'react';
import { Bell, Check, Globe, RotateCcw, Shield, Terminal, User } from 'lucide-react';
import type { CurrencyCode } from '@/src/types/subscription';
import { useSubSlayerStore } from '@/src/store/useSubSlayerStore';
import { useRipple } from '@/src/hooks';
import { showAppToast } from '@/src/utils/toast';
import { Button, Card, Input, Modal, Toggle } from '@/src/components/ui';
import { RippleLayer } from '@/src/components/ui/RippleLayer';

interface SettingsPageProps {
  onOpenSandbox?: () => void;
}

const CURRENCIES: { code: CurrencyCode; label: string; symbol: string }[] = [
  { code: 'INR', label: 'Indian Rupee', symbol: '₹' },
  { code: 'USD', label: 'US Dollar', symbol: '$' },
  { code: 'EUR', label: 'Euro', symbol: '€' },
];

export const SettingsPage: React.FC<SettingsPageProps> = ({ onOpenSandbox }) => {
  const settings = useSubSlayerStore((s) => s.settings);
  const updateSettings = useSubSlayerStore((s) => s.updateSettings);
  const resetAllData = useSubSlayerStore((s) => s.resetAllData);
  const { ripples, triggerRipple } = useRipple();

  const [nameInput, setNameInput] = useState(settings.userName);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  useEffect(() => {
    setNameInput(settings.userName);
  }, [settings.userName]);

  const initials = nameInput
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nameInput.trim();
    if (!cleaned) return;
    updateSettings({ userName: cleaned });
    showAppToast('Profile updated', 'success');
  };

  return (
    <div className="max-w-3xl space-y-6">
      {/* Architectural Section Band */}
      <div className="flex items-center gap-4">
        <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#E3A018] whitespace-nowrap">
          04 · Workspace Preferences
        </span>
        <div className="flex-1 h-px bg-white/15" />
        <span className="hidden sm:inline font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-400 whitespace-nowrap">
          Local-First Config
        </span>
      </div>

      {/* Profile */}
      <Card className="space-y-5">
        <div className="flex items-center gap-2.5">
          <User className="h-4 w-4 text-[#8BAEFF]" />
          <h2 className="text-base font-bold text-[#F4F3EE]">Profile</h2>
        </div>

        <form onSubmit={handleSaveProfile} className="flex flex-col sm:flex-row sm:items-end gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-none bg-[#1E5BFF]/18 border border-[#1E5BFF]/55 font-mono text-lg font-bold text-[#8BAEFF] shrink-0">
            {initials || 'SS'}
          </div>

          <Input
            label="Display name"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            placeholder="Your name"
          />

          <Button
            type="submit"
            variant="bone"
            disabled={!nameInput.trim() || nameInput.trim() === settings.userName}
          >
            Save Name
          </Button>
        </form>
      </Card>

      {/* Currency Switch */}
      <Card className="space-y-4">
        <div className="flex items-center gap-2.5">
          <Globe className="h-4 w-4 text-[#38BDF8]" />
          <div>
            <h2 className="text-base font-bold text-[#F4F3EE]">Display Currency</h2>
            <p className="text-xs text-zinc-400">
              Switching currency updates all metrics, charts, and cards instantly.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {CURRENCIES.map((item) => {
            const active = settings.currency === item.code;
            return (
              <button
                key={item.code}
                type="button"
                onClick={(e) => {
                  triggerRipple(e);
                  updateSettings({ currency: item.code });
                  showAppToast(`Currency switched to ${item.code}`, 'info');
                }}
                className={`relative overflow-hidden rounded-none border px-4 py-3 text-left flex items-center justify-between transition-colors cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E5BFF] ${
                  active
                    ? 'bg-[#1E5BFF]/18 border-[#1E5BFF] text-[#F4F3EE]'
                    : 'bg-[#08090B] border-white/15 text-zinc-300 hover:border-white/35'
                }`}
              >
                <RippleLayer ripples={ripples} colorClassName="bg-white/15" />
                <div className="relative z-10">
                  <p className="font-[var(--ss-font-display)] text-base font-bold">
                    {item.symbol} {item.code}
                  </p>
                  <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-400">
                    {item.label}
                  </p>
                </div>
                {active && <Check className="h-4 w-4 text-[#8BAEFF] relative z-10" />}
              </button>
            );
          })}
        </div>
      </Card>

      {/* Notification Toggles */}
      <Card className="space-y-4">
        <div className="flex items-center gap-2.5">
          <Bell className="h-4 w-4 text-[#E3A018]" />
          <h2 className="text-base font-bold text-[#F4F3EE]">Alert Preferences</h2>
        </div>

        <div className="space-y-4 divide-y divide-white/12">
          <Toggle
            checked={settings.notifications.renewalAlerts}
            onChange={(val) =>
              updateSettings({
                notifications: { ...settings.notifications, renewalAlerts: val },
              })
            }
            label="Upcoming renewal reminders"
            description="Warn 3 days before a recurring charge posts."
          />
          <div className="pt-4">
            <Toggle
              checked={settings.notifications.vampireAlerts}
              onChange={(val) =>
                updateSettings({
                  notifications: { ...settings.notifications, vampireAlerts: val },
                })
              }
              label="Vampire inactivity alerts"
              description="Flag plans with zero activity over 30 days or sudden price hikes."
            />
          </div>
          <div className="pt-4">
            <Toggle
              checked={settings.notifications.trialEndingAlerts}
              onChange={(val) =>
                updateSettings({
                  notifications: { ...settings.notifications, trialEndingAlerts: val },
                })
              }
              label="Free trial expiration warnings"
              description="Highlight trials converting to paid plans within 72 hours."
            />
          </div>
          <div className="pt-4">
            <Toggle
              checked={settings.notifications.weeklyDigest}
              onChange={(val) =>
                updateSettings({
                  notifications: { ...settings.notifications, weeklyDigest: val },
                })
              }
              label="Weekly savings digest"
              description="Summary of annualized spend and recovered funds every Sunday."
            />
          </div>
        </div>
      </Card>

      {/* UI Primitive Sandbox Launcher */}
      {onOpenSandbox && (
        <Card className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Terminal className="h-5 w-5 text-[#38BDF8] shrink-0 mt-0.5" />
            <div>
              <h2 className="text-base font-bold text-[#F4F3EE]">
                UI Primitive Sandbox
              </h2>
              <p className="text-xs text-zinc-400 mt-1">
                Inspect all 15 UI primitives, motion tokens, and 7 custom hooks in an isolated testbed.
              </p>
            </div>
          </div>
          <Button variant="secondary" onClick={onOpenSandbox}>
            Open Sandbox
          </Button>
        </Card>
      )}

      {/* Data Reset & About */}
      <Card className="space-y-4 border-[#D9381E]/45">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-[#F4F3EE]">Reset Ledger Data</h2>
            <p className="text-xs text-zinc-400 mt-1">
              Restore the initial 12 sample subscriptions, clear scan history, and reset preferences.
            </p>
          </div>
          <Button
            variant="danger"
            leftIcon={<RotateCcw className="h-4 w-4" />}
            onClick={() => setConfirmResetOpen(true)}
          >
            Reset Data
          </Button>
        </div>
      </Card>

      <Card className="flex items-start gap-3">
        <Shield className="h-5 w-5 text-[#10D48E] shrink-0 mt-0.5" />
        <div>
          <h3 className="text-sm font-bold text-[#F4F3EE]">About SubSlayer</h3>
          <p className="mt-1 text-xs text-zinc-400 leading-relaxed">
            SubSlayer stores your subscription ledger locally in your browser with schema-validated persistence. No bank credentials or external telemetry leave your device.
          </p>
        </div>
      </Card>

      <Modal
        open={confirmResetOpen}
        onClose={() => setConfirmResetOpen(false)}
        title="Reset all SubSlayer data?"
        description="All custom subscriptions, saved views, and savings records will revert to defaults."
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmResetOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                resetAllData();
                setNameInput('Aarav Sharma');
                setConfirmResetOpen(false);
                showAppToast('Ledger reset to default seed data', 'info');
              }}
            >
              Confirm Reset
            </Button>
          </>
        }
      >
        <p className="text-sm text-zinc-300">
          This action immediately restores the 12 default subscriptions and clears your scan state.
        </p>
      </Modal>
    </div>
  );
};
