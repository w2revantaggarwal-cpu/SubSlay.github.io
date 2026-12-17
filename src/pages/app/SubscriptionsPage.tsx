import React, { useMemo, useState } from 'react';
import { motion, Reorder, useDragControls } from 'framer-motion';
import {
  BookmarkPlus,
  CheckSquare,
  Edit3,
  Eye,
  GripVertical,
  LayoutGrid,
  List,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Search,
  Skull,
  Square,
  Trash2,
  X,
} from 'lucide-react';
import type {
  Subscription,
  SubscriptionFilter,
  SubscriptionSort,
} from '@/src/types/subscription';
import { useSubSlayerStore } from '@/src/store/useSubSlayerStore';
import { useDebounce, useReducedMotion, useRipple } from '@/src/hooks';
import { formatCurrency } from '@/src/utils/currency';
import { daysUntil, formatShortDate } from '@/src/utils/dates';
import { getMonthlyCostINR } from '@/src/utils/vampire';
import { showAppToast, showUndoSnackbar } from '@/src/utils/toast';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Select,
  Tabs,
} from '@/src/components/ui';
import { RippleLayer } from '@/src/components/ui/RippleLayer';

interface SubscriptionsPageProps {
  onOpenAdd: () => void;
  onEditSubscription: (sub: Subscription) => void;
  onReviewSubscription: (sub: Subscription) => void;
  onSlaySubscription: (sub: Subscription) => void;
  onDeleteSubscription: (sub: Subscription) => void;
}

interface SubscriptionCardItemProps {
  sub: Subscription;
  currency: 'INR' | 'USD' | 'EUR';
  selected: boolean;
  listMode: boolean;
  reducedMotion: boolean;
  onToggleSelect: (id: string) => void;
  onReview: (sub: Subscription) => void;
  onEdit: (sub: Subscription) => void;
  onPause: (sub: Subscription) => void;
  onResume: (sub: Subscription) => void;
  onRestore: (sub: Subscription) => void;
  onSlay: (sub: Subscription) => void;
  onDelete: (sub: Subscription) => void;
}

const SubscriptionCardContent: React.FC<
  SubscriptionCardItemProps & { dragHandleProps?: ReturnType<typeof useDragControls> }
> = ({
  sub,
  currency,
  selected,
  listMode,
  reducedMotion,
  dragHandleProps,
  onToggleSelect,
  onReview,
  onEdit,
  onPause,
  onResume,
  onRestore,
  onSlay,
  onDelete,
}) => {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const { ripples, triggerRipple } = useRipple();

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion || listMode) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 4.5, ry: px * 4.5 });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  const badgeVariant =
    sub.status === 'cancelled'
      ? 'emerald'
      : sub.status === 'paused'
        ? 'neutral'
        : sub.status === 'trial'
          ? 'amber'
          : sub.isVampire
            ? 'crimson'
            : 'violet';

  const badgeText =
    sub.isVampire && sub.status !== 'cancelled' && sub.status !== 'paused'
      ? 'Vampire'
      : sub.status.charAt(0).toUpperCase() + sub.status.slice(1);

  const daysLeft = daysUntil(sub.nextBillingDate);

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={
        reducedMotion || listMode
          ? undefined
          : {
              transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
              transition: 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)',
            }
      }
      className="h-full"
    >
      <Card
        interactive
        className={`group h-full flex ${
          listMode
            ? 'flex-col sm:flex-row sm:items-center justify-between gap-4'
            : 'flex-col justify-between gap-4'
        } ${selected ? 'border-[#1E5BFF] bg-[#12151E]' : ''} ${
          sub.isVampire && sub.status !== 'cancelled' && sub.status !== 'paused'
            ? 'border-[#D9381E]/50'
            : ''
        }`}
      >
        <div className={listMode ? 'flex-1 min-w-0 space-y-2' : 'space-y-3'}>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={(e) => {
                  triggerRipple(e);
                  onToggleSelect(sub.id);
                }}
                aria-label={selected ? `Deselect ${sub.name}` : `Select ${sub.name}`}
                className="relative overflow-hidden text-zinc-400 hover:text-[#F4F3EE] transition-all hover:scale-110 active:scale-95 p-1 rounded-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E5BFF]"
              >
                <RippleLayer ripples={ripples} colorClassName="bg-white/20" />
                {selected ? (
                  <CheckSquare className="h-4 w-4 text-[#1E5BFF] relative z-10" />
                ) : (
                  <Square className="h-4 w-4 relative z-10" />
                )}
              </button>

              <span
                className="h-2.5 w-2.5 rounded-none shrink-0"
                style={{ backgroundColor: sub.color }}
                aria-hidden="true"
              />

              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-400">
                {sub.category}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <Badge variant={badgeVariant} size="sm">
                {badgeText}
              </Badge>

              {listMode && dragHandleProps && (
                <button
                  type="button"
                  aria-label={`Drag to reorder ${sub.name}`}
                  onPointerDown={(e) => dragHandleProps.start(e)}
                  className="touch-none p-1.5 rounded-none text-zinc-400 hover:text-[#F4F3EE] hover:bg-white/[0.06] cursor-grab active:cursor-grabbing"
                >
                  <GripVertical className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={(e) => {
                triggerRipple(e);
                onReview(sub);
              }}
              className="relative overflow-hidden flex items-center gap-2.5 text-left min-w-0 cursor-pointer rounded-none pr-1 group/name"
            >
              <RippleLayer ripples={ripples} colorClassName="bg-white/15" />
              <span
                className="relative z-10 flex h-8 w-8 items-center justify-center rounded-none font-mono text-xs font-bold shrink-0 border border-white/20 transition-transform duration-200 group-hover:scale-105"
                style={{
                  backgroundColor: `${sub.color}22`,
                  color: sub.color,
                  borderColor: `${sub.color}55`,
                }}
                aria-hidden="true"
              >
                {sub.name
                  .split(' ')
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((w) => w[0]?.toUpperCase())
                  .join('')}
              </span>
              <span className="relative z-10 font-[var(--ss-font-display)] text-base font-bold text-[#F4F3EE] group-hover/name:text-[#8BAEFF] transition-colors truncate">
                {sub.name}
              </span>
            </button>

            <div className="text-right shrink-0">
              <span className="font-[var(--ss-font-display)] tabular-nums text-lg font-extrabold text-[#F4F3EE]">
                {formatCurrency(sub.cost, currency)}
              </span>
              <span className="font-mono text-[11px] text-zinc-400">/{sub.billingCycle}</span>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>
              {sub.status === 'cancelled'
                ? 'Cancelled'
                : `Renews ${formatShortDate(sub.nextBillingDate)} (${daysLeft >= 0 ? `${daysLeft}d` : 'past'})`}
            </span>
            <span className="font-mono tabular-nums">
              {sub.lastUsedDays === 0 ? 'Used today' : `${sub.lastUsedDays}d idle`}
            </span>
          </div>

          {sub.isVampire && sub.vampireReasons.length > 0 && (
            <p className="text-xs text-[#FF8C7A] line-clamp-1">
              {sub.vampireReasons[0]}
            </p>
          )}
        </div>

        {/* Quick Actions with Hover/Focus Reveal on Grid */}
        <div
          className={`${
            listMode
              ? 'flex flex-wrap items-center gap-1.5 shrink-0'
              : 'pt-3 border-t border-white/12 flex flex-wrap items-center justify-between gap-2 md:opacity-80 md:group-hover:opacity-100 md:group-focus-within:opacity-100 transition-opacity duration-200'
          }`}
        >
          <div className="flex items-center gap-1">
            <Button
              size="sm"
              variant="ghost"
              aria-label={`Inspect ${sub.name}`}
              leftIcon={<Eye className="h-3.5 w-3.5" />}
              onClick={() => onReview(sub)}
            >
              Details
            </Button>
            <Button
              size="sm"
              variant="ghost"
              aria-label={`Edit ${sub.name}`}
              onClick={() => onEdit(sub)}
            >
              <Edit3 className="h-3.5 w-3.5 transition-transform duration-150 group-hover:scale-110" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              aria-label={`Delete ${sub.name}`}
              className="text-slate-400 hover:text-[#FF7A70]"
              onClick={() => onDelete(sub)}
            >
              <Trash2 className="h-3.5 w-3.5 transition-transform duration-150 group-hover:scale-110" />
            </Button>
          </div>

          <div className="flex items-center gap-1.5">
            {sub.status === 'cancelled' ? (
              <Button
                size="sm"
                variant="emerald"
                leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
                onClick={() => onRestore(sub)}
              >
                Restore
              </Button>
            ) : (
              <>
                {sub.status === 'paused' ? (
                  <Button
                    size="sm"
                    variant="secondary"
                    aria-label={`Resume ${sub.name}`}
                    onClick={() => onResume(sub)}
                  >
                    <Play className="h-3.5 w-3.5" />
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    variant="secondary"
                    aria-label={`Pause ${sub.name}`}
                    onClick={() => onPause(sub)}
                  >
                    <Pause className="h-3.5 w-3.5" />
                  </Button>
                )}

                <Button
                  size="sm"
                  variant="danger"
                  leftIcon={<Skull className="h-3.5 w-3.5" />}
                  onClick={() => onSlay(sub)}
                >
                  Slay
                </Button>
              </>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
};

const ReorderableSubscriptionRow: React.FC<SubscriptionCardItemProps> = (props) => {
  const dragControls = useDragControls();
  return (
    <Reorder.Item
      value={props.sub}
      dragListener={false}
      dragControls={dragControls}
      whileDrag={{ scale: 1.015, zIndex: 30 }}
      className="list-none"
    >
      <SubscriptionCardContent {...props} dragHandleProps={dragControls} />
    </Reorder.Item>
  );
};

export const SubscriptionsPage: React.FC<SubscriptionsPageProps> = ({
  onOpenAdd,
  onEditSubscription,
  onReviewSubscription,
  onSlaySubscription,
  onDeleteSubscription,
}) => {
  const subscriptions = useSubSlayerStore((s) => s.subscriptions);
  const savedViews = useSubSlayerStore((s) => s.savedViews);
  const currency = useSubSlayerStore((s) => s.settings.currency);
  const reorderSubscriptions = useSubSlayerStore((s) => s.reorderSubscriptions);
  const pauseSubscription = useSubSlayerStore((s) => s.pauseSubscription);
  const resumeSubscription = useSubSlayerStore((s) => s.resumeSubscription);
  const restoreSlainSubscription = useSubSlayerStore((s) => s.restoreSlainSubscription);
  const restoreSnapshot = useSubSlayerStore((s) => s.restoreSnapshot);
  const bulkPause = useSubSlayerStore((s) => s.bulkPause);
  const bulkResume = useSubSlayerStore((s) => s.bulkResume);
  const bulkSlay = useSubSlayerStore((s) => s.bulkSlay);
  const bulkDelete = useSubSlayerStore((s) => s.bulkDelete);
  const saveView = useSubSlayerStore((s) => s.saveView);
  const deleteView = useSubSlayerStore((s) => s.deleteView);

  const reducedMotion = useReducedMotion();
  const { ripples, triggerRipple } = useRipple();

  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebounce(searchInput, 220);
  const [statusFilter, setStatusFilter] = useState<SubscriptionFilter>('all');
  const [sortBy, setSortBy] = useState<SubscriptionSort>('custom');
  const [layoutMode, setLayoutMode] = useState<'grid' | 'reorder'>('grid');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [newViewName, setNewViewName] = useState('');
  const [showSaveViewInput, setShowSaveViewInput] = useState(false);

  const counts = useMemo(() => {
    return {
      all: subscriptions.length,
      active: subscriptions.filter((s) => s.status === 'active').length,
      vampire: subscriptions.filter(
        (s) => (s.status === 'active' || s.status === 'trial') && s.isVampire
      ).length,
      trial: subscriptions.filter((s) => s.status === 'trial').length,
      paused: subscriptions.filter((s) => s.status === 'paused').length,
      cancelled: subscriptions.filter((s) => s.status === 'cancelled').length,
    };
  }, [subscriptions]);

  const filtered = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();

    const matches = subscriptions.filter((sub) => {
      if (q) {
        const hit =
          sub.name.toLowerCase().includes(q) ||
          sub.category.toLowerCase().includes(q) ||
          (sub.notes?.toLowerCase().includes(q) ?? false);
        if (!hit) return false;
      }

      switch (statusFilter) {
        case 'active':
          return sub.status === 'active';
        case 'vampire':
          return (sub.status === 'active' || sub.status === 'trial') && sub.isVampire;
        case 'trial':
          return sub.status === 'trial';
        case 'paused':
          return sub.status === 'paused';
        case 'cancelled':
          return sub.status === 'cancelled';
        case 'all':
        default:
          return true;
      }
    });

    const sorted = [...matches];
    switch (sortBy) {
      case 'nextBilling':
        sorted.sort((a, b) => daysUntil(a.nextBillingDate) - daysUntil(b.nextBillingDate));
        break;
      case 'priceDesc':
        sorted.sort(
          (a, b) =>
            getMonthlyCostINR(b.cost, b.billingCycle) -
            getMonthlyCostINR(a.cost, a.billingCycle)
        );
        break;
      case 'priceAsc':
        sorted.sort(
          (a, b) =>
            getMonthlyCostINR(a.cost, a.billingCycle) -
            getMonthlyCostINR(b.cost, b.billingCycle)
        );
        break;
      case 'nameAsc':
        sorted.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'custom':
      default:
        sorted.sort((a, b) => a.order - b.order);
        break;
    }

    return sorted;
  }, [subscriptions, debouncedSearch, statusFilter, sortBy]);

  const isReorderListActive =
    layoutMode === 'reorder' &&
    sortBy === 'custom' &&
    statusFilter === 'all' &&
    debouncedSearch.trim() === '';

  const allFilteredSelected =
    filtered.length > 0 && filtered.every((s) => selectedIds.includes(s.id));

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (allFilteredSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filtered.map((s) => s.id));
    }
  };

  const switchToReorderMode = () => {
    setStatusFilter('all');
    setSearchInput('');
    setSortBy('custom');
    setLayoutMode('reorder');
  };

  const handleSaveView = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newViewName.trim()) return;
    saveView({
      name: newViewName.trim(),
      search: searchInput,
      statusFilter,
      sortBy,
    });
    showAppToast(`Saved view "${newViewName.trim()}"`, 'success');
    setNewViewName('');
    setShowSaveViewInput(false);
  };

  const handlePause = (sub: Subscription) => {
    const snap = pauseSubscription(sub.id);
    if (snap) {
      showUndoSnackbar(`Paused ${sub.name}`, () => restoreSnapshot(snap));
    }
  };

  const handleResume = (sub: Subscription) => {
    const snap = resumeSubscription(sub.id);
    if (snap) {
      showUndoSnackbar(`Resumed ${sub.name}`, () => restoreSnapshot(snap));
    }
  };

  const handleRestore = (sub: Subscription) => {
    restoreSlainSubscription(sub.id);
    showAppToast(`Restored ${sub.name} to active`, 'info');
  };

  const runBulkAction = (
    action: 'pause' | 'resume' | 'slay' | 'delete',
    label: string
  ) => {
    if (selectedIds.length === 0) return;
    const count = selectedIds.length;
    const snap =
      action === 'pause'
        ? bulkPause(selectedIds)
        : action === 'resume'
          ? bulkResume(selectedIds)
          : action === 'slay'
            ? bulkSlay(selectedIds)
            : bulkDelete(selectedIds);

    setSelectedIds([]);
    showUndoSnackbar(`${label} ${count} subscription${count === 1 ? '' : 's'}`, () => {
      restoreSnapshot(snap);
    });
  };

  return (
    <div className="space-y-5 pb-20">
      {/* Architectural Section Band */}
      <div className="flex items-center gap-4">
        <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#1E5BFF] whitespace-nowrap">
          02 · Recurring Ledger
        </span>
        <div className="flex-1 h-px bg-white/15" />
        <span className="hidden sm:inline font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-400 whitespace-nowrap">
          {subscriptions.length} Tracked Plans
        </span>
      </div>

      {/* Saved Views Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-400 mr-1">
            Saved Views:
          </span>
          {savedViews.map((view) => {
            const active =
              view.statusFilter === statusFilter &&
              view.sortBy === sortBy &&
              view.search === searchInput;

            return (
              <div key={view.id} className="inline-flex items-center">
                <button
                  type="button"
                  onClick={(e) => {
                    triggerRipple(e);
                    setSearchInput(view.search);
                    setStatusFilter(view.statusFilter);
                    setSortBy(view.sortBy);
                    if (view.sortBy !== 'custom' || view.statusFilter !== 'all') {
                      setLayoutMode('grid');
                    }
                  }}
                  className={`relative overflow-hidden px-3 py-1.5 rounded-none font-mono text-[11px] uppercase tracking-[0.08em] border transition-colors cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E5BFF] ${
                    active
                      ? 'bg-[#1E5BFF]/20 border-[#1E5BFF] text-[#F4F3EE]'
                      : 'bg-[#08090B] border-white/15 text-zinc-300 hover:border-white/35'
                  }`}
                >
                  <RippleLayer ripples={ripples} colorClassName="bg-white/15" />
                  <span className="relative z-10">{view.name}</span>
                </button>
                {!view.isDefault && (
                  <button
                    type="button"
                    aria-label={`Delete saved view ${view.name}`}
                    onClick={() => deleteView(view.id)}
                    className="ml-1 text-zinc-500 hover:text-[#FF8C7A] p-1 transition-colors cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {showSaveViewInput ? (
          <form onSubmit={handleSaveView} className="flex items-center gap-2">
            <Input
              placeholder="View name..."
              value={newViewName}
              onChange={(e) => setNewViewName(e.target.value)}
              containerClassName="w-44"
            />
            <Button type="submit" size="sm" variant="primary" disabled={!newViewName.trim()}>
              Save
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setShowSaveViewInput(false)}
            >
              Cancel
            </Button>
          </form>
        ) : (
          <Button
            size="sm"
            variant="outline"
            leftIcon={<BookmarkPlus className="h-3.5 w-3.5" />}
            onClick={() => setShowSaveViewInput(true)}
          >
            Save current view
          </Button>
        )}
      </div>

      {/* Toolbar: Search, Filter Chips, Sort, Grid/Reorder Toggle, Select All */}
      <Card padding="sm" className="space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex-1 max-w-md">
            <Input
              placeholder="Search subscriptions, categories, notes..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              leftIcon={<Search className="h-4 w-4" />}
              rightElement={
                searchInput ? (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setSearchInput('')}
                    className="text-zinc-400 hover:text-[#F4F3EE] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                ) : undefined
              }
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="w-48">
              <Select
                aria-label="Sort subscriptions"
                value={sortBy}
                onChange={(e) => {
                  const val = e.target.value as SubscriptionSort;
                  setSortBy(val);
                  if (val !== 'custom') setLayoutMode('grid');
                }}
                options={[
                  { value: 'custom', label: 'Sort: Custom Order' },
                  { value: 'nextBilling', label: 'Sort: Next Billing' },
                  { value: 'priceDesc', label: 'Sort: Price High → Low' },
                  { value: 'priceAsc', label: 'Sort: Price Low → High' },
                  { value: 'nameAsc', label: 'Sort: Name A → Z' },
                ]}
              />
            </div>

            <div className="inline-flex items-center p-1 rounded-none bg-[#08090B] border border-white/15">
              <Button
                size="sm"
                variant={layoutMode === 'grid' ? 'secondary' : 'ghost'}
                leftIcon={<LayoutGrid className="h-3.5 w-3.5" />}
                onClick={() => setLayoutMode('grid')}
              >
                Grid
              </Button>
              <Button
                size="sm"
                variant={layoutMode === 'reorder' ? 'secondary' : 'ghost'}
                leftIcon={<List className="h-3.5 w-3.5" />}
                onClick={switchToReorderMode}
              >
                Reorder
              </Button>
            </div>

            <Button
              size="sm"
              variant="secondary"
              leftIcon={
                allFilteredSelected ? (
                  <CheckSquare className="h-4 w-4 text-[#1E5BFF]" />
                ) : (
                  <Square className="h-4 w-4" />
                )
              }
              onClick={toggleSelectAll}
            >
              {allFilteredSelected ? 'Deselect All' : 'Select All'}
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <Tabs
            layoutIdPrefix="sub-filters"
            size="sm"
            activeTab={statusFilter}
            onChange={(id) => {
              setStatusFilter(id as SubscriptionFilter);
              if (id !== 'all') setLayoutMode('grid');
            }}
            items={[
              { id: 'all', label: 'All', count: counts.all },
              { id: 'active', label: 'Active', count: counts.active },
              { id: 'vampire', label: 'Vampire', count: counts.vampire },
              { id: 'trial', label: 'Trial', count: counts.trial },
              { id: 'paused', label: 'Paused', count: counts.paused },
              { id: 'cancelled', label: 'Cancelled', count: counts.cancelled },
            ]}
          />

          {isReorderListActive && (
            <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7A9EFF]">
              Drag grip handle to reorder · order persists automatically
            </span>
          )}
        </div>
      </Card>

      {/* Cards Grid or Smooth Reorder List */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<Plus className="h-6 w-6" />}
          title="No matching subscriptions"
          description="Try clearing your search or status filter, or add a new recurring subscription."
          actionLabel="Add Subscription"
          onAction={onOpenAdd}
        />
      ) : isReorderListActive ? (
        <Reorder.Group
          axis="y"
          values={filtered}
          onReorder={(newList) => reorderSubscriptions(newList.map((s) => s.id))}
          className="flex flex-col gap-3 p-0 m-0"
        >
          {filtered.map((sub) => (
            <ReorderableSubscriptionRow
              key={sub.id}
              sub={sub}
              currency={currency}
              selected={selectedIds.includes(sub.id)}
              listMode
              reducedMotion={reducedMotion}
              onToggleSelect={toggleSelect}
              onReview={onReviewSubscription}
              onEdit={onEditSubscription}
              onPause={handlePause}
              onResume={handleResume}
              onRestore={handleRestore}
              onSlay={onSlaySubscription}
              onDelete={onDeleteSubscription}
            />
          ))}
        </Reorder.Group>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((sub, idx) => (
            <motion.div
              key={sub.id}
              initial={reducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: reducedMotion ? 0 : 0.28,
                delay: reducedMotion ? 0 : Math.min(idx, 12) * 0.035,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="h-full"
            >
              <SubscriptionCardContent
                sub={sub}
                currency={currency}
                selected={selectedIds.includes(sub.id)}
                listMode={false}
                reducedMotion={reducedMotion}
                onToggleSelect={toggleSelect}
                onReview={onReviewSubscription}
                onEdit={onEditSubscription}
                onPause={handlePause}
                onResume={handleResume}
                onRestore={handleRestore}
                onSlay={onSlaySubscription}
                onDelete={onDeleteSubscription}
              />
            </motion.div>
          ))}
        </div>
      )}

      {/* Floating Bulk Action Bar */}
      {selectedIds.length > 0 && (
        <div className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-30 bg-[#0B0C10] rounded-none px-4 py-3 flex flex-wrap items-center gap-3 shadow-2xl border border-[#1E5BFF] max-w-[calc(100vw-2rem)]">
          <span className="font-mono tabular-nums text-[11px] uppercase tracking-[0.14em] font-semibold text-[#F4F3EE] px-2">
            {selectedIds.length} selected
          </span>
          <Button
            size="sm"
            variant="secondary"
            leftIcon={<Pause className="h-3.5 w-3.5" />}
            onClick={() => runBulkAction('pause', 'Paused')}
          >
            Pause
          </Button>
          <Button
            size="sm"
            variant="secondary"
            leftIcon={<Play className="h-3.5 w-3.5" />}
            onClick={() => runBulkAction('resume', 'Resumed')}
          >
            Resume
          </Button>
          <Button
            size="sm"
            variant="danger"
            leftIcon={<Skull className="h-3.5 w-3.5" />}
            onClick={() => runBulkAction('slay', 'Slain')}
          >
            Slay
          </Button>
          <Button
            size="sm"
            variant="outline"
            leftIcon={<Trash2 className="h-3.5 w-3.5" />}
            onClick={() => runBulkAction('delete', 'Deleted')}
          >
            Delete
          </Button>
          <button
            type="button"
            onClick={() => setSelectedIds([])}
            aria-label="Clear selection"
            className="p-1.5 rounded-none text-white/50 hover:text-[#F4F3EE] hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
};
