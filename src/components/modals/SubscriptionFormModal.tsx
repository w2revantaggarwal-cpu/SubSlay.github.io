import React, { useEffect, useState } from 'react';
import { z } from 'zod';
import type {
  BillingCycle,
  Subscription,
  SubscriptionCategory,
  SubscriptionStatus,
} from '@/src/types/subscription';
import { useSubSlayerStore } from '@/src/store/useSubSlayerStore';
import { CURRENCY_SYMBOLS, convertFromINR, convertToINR } from '@/src/utils/currency';
import { isPastDate, relativeIsoDate, toDateInputValue } from '@/src/utils/dates';
import { showAppToast } from '@/src/utils/toast';
import { Button, Input, Modal, Select, Toggle } from '@/src/components/ui';

interface SubscriptionFormModalProps {
  open: boolean;
  editingSubscription?: Subscription | null;
  onClose: () => void;
}

const CATEGORIES: SubscriptionCategory[] = [
  'Streaming',
  'Music',
  'Fitness',
  'Productivity',
  'Gaming',
  'Design',
  'Education',
  'Cloud',
  'News',
];

const formSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters'),
  category: z.enum([
    'Streaming',
    'Music',
    'Fitness',
    'Productivity',
    'Gaming',
    'Design',
    'Education',
    'Cloud',
    'News',
  ]),
  costInput: z
    .string()
    .trim()
    .refine((v) => !Number.isNaN(Number(v)) && Number(v) > 0, {
      message: 'Enter a valid amount greater than 0',
    }),
  billingCycle: z.enum(['monthly', 'yearly', 'weekly']),
  nextBillingDate: z.string().min(1, 'Billing date is required'),
  status: z.enum(['active', 'trial', 'paused', 'cancelled']),
  lastUsedDays: z
    .string()
    .trim()
    .refine((v) => !Number.isNaN(Number(v)) && Number(v) >= 0, {
      message: 'Days since last use must be 0 or higher',
    }),
  trialEndsInDays: z.string().optional(),
  notes: z.string().max(240, 'Notes must be 240 characters or fewer').optional(),
  priceIncreasedRecently: z.boolean(),
});

export const SubscriptionFormModal: React.FC<SubscriptionFormModalProps> = ({
  open,
  editingSubscription,
  onClose,
}) => {
  const currency = useSubSlayerStore((s) => s.settings.currency);
  const addSubscription = useSubSlayerStore((s) => s.addSubscription);
  const updateSubscription = useSubSlayerStore((s) => s.updateSubscription);

  const [name, setName] = useState('');
  const [category, setCategory] = useState<SubscriptionCategory>('Streaming');
  const [costInput, setCostInput] = useState('');
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly');
  const [nextBillingDate, setNextBillingDate] = useState(
    toDateInputValue(relativeIsoDate(14))
  );
  const [status, setStatus] = useState<SubscriptionStatus>('active');
  const [lastUsedDays, setLastUsedDays] = useState('3');
  const [trialEndsInDays, setTrialEndsInDays] = useState('7');
  const [notes, setNotes] = useState('');
  const [priceIncreasedRecently, setPriceIncreasedRecently] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const currencyRef = React.useRef(currency);
  currencyRef.current = currency;

  const initialEditDate = editingSubscription
    ? toDateInputValue(editingSubscription.nextBillingDate)
    : null;

  useEffect(() => {
    if (!open) return;

    const activeCurrency = currencyRef.current;
    if (editingSubscription) {
      const converted = convertFromINR(editingSubscription.cost, activeCurrency);
      setName(editingSubscription.name);
      setCategory(editingSubscription.category);
      setCostInput(
        activeCurrency === 'INR'
          ? String(Math.round(converted))
          : converted.toFixed(2)
      );
      setBillingCycle(editingSubscription.billingCycle);
      setNextBillingDate(toDateInputValue(editingSubscription.nextBillingDate));
      setStatus(editingSubscription.status);
      setLastUsedDays(String(editingSubscription.lastUsedDays));
      setTrialEndsInDays(String(editingSubscription.trialEndsInDays ?? 7));
      setNotes(editingSubscription.notes ?? '');
      setPriceIncreasedRecently(Boolean(editingSubscription.priceIncreasedRecently));
    } else {
      setName('');
      setCategory('Streaming');
      setCostInput('');
      setBillingCycle('monthly');
      setNextBillingDate(toDateInputValue(relativeIsoDate(14)));
      setStatus('active');
      setLastUsedDays('0');
      setTrialEndsInDays('7');
      setNotes('');
      setPriceIncreasedRecently(false);
    }
    setTouched({});
  }, [open, editingSubscription]);

  const parsedValidation = formSchema.safeParse({
    name,
    category,
    costInput,
    billingCycle,
    nextBillingDate,
    status,
    lastUsedDays,
    trialEndsInDays,
    notes,
    priceIncreasedRecently,
  });

  const fieldErrors: Record<string, string> = {};
  if (!parsedValidation.success) {
    for (const issue of parsedValidation.error.issues) {
      const key = String(issue.path[0] ?? '');
      if (key && !fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
  }

  const unchangedPastEditDate =
    Boolean(editingSubscription) && initialEditDate === nextBillingDate;
  if (
    nextBillingDate &&
    status !== 'cancelled' &&
    !unchangedPastEditDate &&
    isPastDate(nextBillingDate)
  ) {
    fieldErrors.nextBillingDate = 'Next billing date cannot be in the past';
  }

  const hasErrors = Object.keys(fieldErrors).length > 0;
  const getError = (field: string) => (touched[field] ? fieldErrors[field] : undefined);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({
      name: true,
      costInput: true,
      nextBillingDate: true,
      lastUsedDays: true,
      notes: true,
    });

    if (!parsedValidation.success || hasErrors) return;

    const costInINR = Math.round(
      convertToINR(Number(parsedValidation.data.costInput), currency)
    );
    const isoDate = new Date(`${parsedValidation.data.nextBillingDate}T00:00:00`).toISOString();

    const payload = {
      name: parsedValidation.data.name,
      category: parsedValidation.data.category,
      cost: Math.max(1, costInINR),
      billingCycle: parsedValidation.data.billingCycle,
      nextBillingDate: isoDate,
      status: parsedValidation.data.status,
      lastUsedDays: Number(parsedValidation.data.lastUsedDays),
      trialEndsInDays:
        parsedValidation.data.status === 'trial'
          ? Math.max(0, Number(trialEndsInDays) || 0)
          : undefined,
      notes: parsedValidation.data.notes,
      priceIncreasedRecently: parsedValidation.data.priceIncreasedRecently,
    };

    if (editingSubscription) {
      updateSubscription(editingSubscription.id, payload);
      showAppToast(`Updated ${payload.name}`, 'success');
    } else {
      addSubscription(payload);
      showAppToast(`Added ${payload.name} to tracker`, 'success');
    }

    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingSubscription ? 'Edit Subscription' : 'Add Subscription'}
      description={
        editingSubscription
          ? 'Update billing details and usage tracking.'
          : 'Track a new recurring charge and watch for vampire signals.'
      }
      size="md"
    >
      <form id="sub-form" onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Service name"
          placeholder="e.g. Figma Pro, Netflix"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onBlur={() => setTouched((t) => ({ ...t, name: true }))}
          error={getError('name')}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value as SubscriptionCategory)}
            options={CATEGORIES.map((c) => ({ value: c, label: c }))}
          />

          <Input
            label={`Cost (${CURRENCY_SYMBOLS[currency]})`}
            type="number"
            step="any"
            min="0"
            placeholder={currency === 'INR' ? '499' : '9.99'}
            value={costInput}
            onChange={(e) => setCostInput(e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, costInput: true }))}
            error={getError('costInput')}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label="Billing cycle"
            value={billingCycle}
            onChange={(e) => setBillingCycle(e.target.value as BillingCycle)}
            options={[
              { value: 'monthly', label: 'Monthly' },
              { value: 'yearly', label: 'Yearly' },
              { value: 'weekly', label: 'Weekly' },
            ]}
          />

          <Input
            label="Next billing date"
            type="date"
            value={nextBillingDate}
            onChange={(e) => {
              setNextBillingDate(e.target.value);
              setTouched((t) => ({ ...t, nextBillingDate: true }));
            }}
            error={getError('nextBillingDate')}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label="Status"
            value={status}
            onChange={(e) => setStatus(e.target.value as SubscriptionStatus)}
            options={[
              { value: 'active', label: 'Active' },
              { value: 'trial', label: 'Free Trial' },
              { value: 'paused', label: 'Paused' },
            ]}
          />

          <Input
            label="Days since last used"
            type="number"
            min="0"
            value={lastUsedDays}
            onChange={(e) => setLastUsedDays(e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, lastUsedDays: true }))}
            error={getError('lastUsedDays')}
          />
        </div>

        {status === 'trial' && (
          <Input
            label="Trial ends in (days)"
            type="number"
            min="0"
            value={trialEndsInDays}
            onChange={(e) => setTrialEndsInDays(e.target.value)}
          />
        )}

        <Toggle
          checked={priceIncreasedRecently}
          onChange={setPriceIncreasedRecently}
          label="Recent price hike"
          description="Flag this subscription if the vendor raised its renewal price."
        />

        <Input
          label="Notes (optional)"
          placeholder="Shared family seat, annual discount, etc."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          onBlur={() => setTouched((t) => ({ ...t, notes: true }))}
          error={getError('notes')}
        />

        <div className="pt-4 flex items-center justify-end gap-3 border-t border-white/15">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="bone">
            {editingSubscription ? 'Save Changes' : 'Add Subscription'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
