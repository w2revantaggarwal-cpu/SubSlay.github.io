import React from 'react';
import {
  AlertTriangle,
  Calendar,
  Clock,
  Edit3,
  Pause,
  Play,
  RotateCcw,
  Skull,
  Trash2,
} from 'lucide-react';
import { Area, AreaChart, ResponsiveContainer, Tooltip as RechartsTooltip } from 'recharts';
import type { Subscription } from '@/src/types/subscription';
import { useSubSlayerStore } from '@/src/store/useSubSlayerStore';
import { convertFromINR, formatCurrency } from '@/src/utils/currency';
import { daysUntil, formatBillingDate } from '@/src/utils/dates';
import { getMonthlyCostINR, getYearlyCostINR } from '@/src/utils/vampire';
import { Badge, Button, Drawer } from '@/src/components/ui';

interface SubscriptionDrawerProps {
  subscription: Subscription | null;
  onClose: () => void;
  onEdit: (sub: Subscription) => void;
  onSlay: (sub: Subscription) => void;
  onDelete: (sub: Subscription) => void;
  onPause: (sub: Subscription) => void;
  onResume: (sub: Subscription) => void;
  onRestore: (sub: Subscription) => void;
}

export const SubscriptionDrawer: React.FC<SubscriptionDrawerProps> = ({
  subscription,
  onClose,
  onEdit,
  onSlay,
  onDelete,
  onPause,
  onResume,
  onRestore,
}) => {
  const currency = useSubSlayerStore((s) => s.settings.currency);

  const priceSeries = (subscription?.priceHistory ?? [subscription?.cost ?? 0]).map(
    (priceInINR, index, arr) => ({
      label: index === arr.length - 1 ? 'Now' : `T-${arr.length - 1 - index}`,
      value: Number(convertFromINR(priceInINR, currency).toFixed(2)),
      rawINR: priceInINR,
    })
  );

  const statusBadgeVariant = subscription
    ? subscription.status === 'cancelled'
      ? 'emerald'
      : subscription.status === 'paused'
        ? 'neutral'
        : subscription.status === 'trial'
          ? 'amber'
          : subscription.isVampire
            ? 'crimson'
            : 'violet'
    : 'neutral';

  const statusLabel = subscription
    ? subscription.isVampire && subscription.status !== 'cancelled' && subscription.status !== 'paused'
      ? 'Vampire Alert'
      : subscription.status.charAt(0).toUpperCase() + subscription.status.slice(1)
    : '';

  return (
    <Drawer
      open={Boolean(subscription)}
      onClose={onClose}
      title={subscription?.name ?? ''}
      subtitle={subscription ? `${subscription.category} · ${subscription.billingCycle}` : ''}
      footer={
        subscription && (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="secondary"
                leftIcon={<Edit3 className="h-3.5 w-3.5" />}
                onClick={() => onEdit(subscription)}
              >
                Edit
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="text-[#FF6B86] hover:bg-[#FF2D55]/10"
                leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                onClick={() => onDelete(subscription)}
              >
                Delete
              </Button>
            </div>

            <div className="flex items-center gap-2">
              {subscription.status === 'cancelled' ? (
                <Button
                  size="sm"
                  variant="emerald"
                  leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
                  onClick={() => onRestore(subscription)}
                >
                  Restore
                </Button>
              ) : (
                <>
                  {subscription.status === 'paused' ? (
                    <Button
                      size="sm"
                      variant="outline"
                      leftIcon={<Play className="h-3.5 w-3.5" />}
                      onClick={() => onResume(subscription)}
                    >
                      Resume
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      leftIcon={<Pause className="h-3.5 w-3.5" />}
                      onClick={() => onPause(subscription)}
                    >
                      Pause
                    </Button>
                  )}

                  <Button
                    size="sm"
                    variant="danger"
                    leftIcon={<Skull className="h-3.5 w-3.5" />}
                    onClick={() => onSlay(subscription)}
                  >
                    Slay
                  </Button>
                </>
              )}
            </div>
          </div>
        )
      }
    >
      {subscription && (
        <div className="space-y-6">
          {/* Top Cost Summary */}
          <div className="glass-panel rounded-2xl p-4 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs text-slate-400">Current plan cost</p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-mono tabular-nums text-2xl font-bold text-white">
                  {formatCurrency(subscription.cost, currency)}
                </span>
                <span className="text-xs text-slate-400">
                  / {subscription.billingCycle}
                </span>
              </div>
              <p className="mt-1 font-mono tabular-nums text-xs text-slate-400">
                {formatCurrency(
                  getMonthlyCostINR(subscription.cost, subscription.billingCycle),
                  currency
                )}
                /mo ·{' '}
                {formatCurrency(
                  getYearlyCostINR(subscription.cost, subscription.billingCycle),
                  currency
                )}
                /yr
              </p>
            </div>

            <div className="flex flex-col items-end gap-2">
              <Badge variant={statusBadgeVariant} size="md">
                {statusLabel}
              </Badge>
              {subscription.discoveredByScan && (
                <Badge variant="cyan" size="sm">
                  Found by Scan
                </Badge>
              )}
            </div>
          </div>

          {/* Vampire Reasons */}
          {subscription.isVampire && subscription.vampireReasons.length > 0 && (
            <div className="rounded-2xl bg-[#FF2D55]/10 border border-[#FF2D55]/25 p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#FF6B86]">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>Vampire Signals Detected</span>
              </div>
              <ul className="mt-2.5 space-y-1.5 text-xs text-slate-200">
                {subscription.vampireReasons.map((reason) => (
                  <li key={reason} className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#FF2D55] shrink-0" />
                    <span>{reason}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Price History Sparkline */}
          <div className="glass-panel rounded-2xl p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-slate-300">
                Price History
              </span>
              {subscription.priceIncreasedRecently && (
                <Badge variant="amber" size="sm">
                  Price hiked
                </Badge>
              )}
            </div>
            <div className="h-28 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={priceSeries}>
                  <defs>
                    <linearGradient id="drawer-spark-grad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={subscription.color} stopOpacity={0.45} />
                      <stop offset="100%" stopColor={subscription.color} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <RechartsTooltip
                    contentStyle={{
                      backgroundColor: '#121A33',
                      border: '1px solid rgba(255,255,255,0.12)',
                      borderRadius: '0.75rem',
                      fontSize: '12px',
                      color: '#F1F5F9',
                    }}
                    formatter={(_val, _name, item) => [
                      formatCurrency(
                        (item?.payload as { rawINR?: number })?.rawINR ?? 0,
                        currency
                      ),
                      'Price',
                    ]}
                  />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke={subscription.color}
                    strokeWidth={2}
                    fill="url(#drawer-spark-grad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Field Details Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="glass-panel rounded-xl p-3.5">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Calendar className="h-3.5 w-3.5" />
                <span>Next Billing</span>
              </div>
              <p className="mt-1.5 text-sm font-medium text-white">
                {formatBillingDate(subscription.nextBillingDate)}
              </p>
              <p className="text-xs text-slate-400 font-mono tabular-nums mt-0.5">
                {daysUntil(subscription.nextBillingDate) >= 0
                  ? `In ${daysUntil(subscription.nextBillingDate)} days`
                  : `${Math.abs(daysUntil(subscription.nextBillingDate))}d ago`}
              </p>
            </div>

            <div className="glass-panel rounded-xl p-3.5">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Clock className="h-3.5 w-3.5" />
                <span>Last Activity</span>
              </div>
              <p className="mt-1.5 text-sm font-medium text-white font-mono tabular-nums">
                {subscription.lastUsedDays === 0
                  ? 'Used today'
                  : `${subscription.lastUsedDays} days ago`}
              </p>
              {typeof subscription.trialEndsInDays === 'number' &&
                subscription.status === 'trial' && (
                  <p className="text-xs text-[#FBBF24] mt-0.5">
                    Trial ends in {subscription.trialEndsInDays}d
                  </p>
                )}
            </div>
          </div>

          {/* Notes */}
          {subscription.notes && (
            <div className="glass-panel rounded-xl p-4">
              <p className="text-xs font-medium text-slate-400 mb-1.5">Notes</p>
              <p className="text-sm text-slate-200 leading-relaxed">
                {subscription.notes}
              </p>
            </div>
          )}
        </div>
      )}
    </Drawer>
  );
};
