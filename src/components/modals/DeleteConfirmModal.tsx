import React from 'react';
import { Trash2 } from 'lucide-react';
import type { Subscription } from '@/src/types/subscription';
import { useSubSlayerStore } from '@/src/store/useSubSlayerStore';
import { formatCurrency } from '@/src/utils/currency';
import { Button, Modal } from '@/src/components/ui';

interface DeleteConfirmModalProps {
  subscription: Subscription | null;
  onClose: () => void;
  onConfirmDelete: (sub: Subscription) => void;
}

export const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({
  subscription,
  onClose,
  onConfirmDelete,
}) => {
  const currency = useSubSlayerStore((s) => s.settings.currency);

  return (
    <Modal
      open={Boolean(subscription)}
      onClose={onClose}
      title="Delete subscription?"
      description="This removes the entry from your active ledger. You can undo right after."
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="danger"
            leftIcon={<Trash2 className="h-4 w-4" />}
            onClick={() => {
              if (subscription) {
                onConfirmDelete(subscription);
                onClose();
              }
            }}
          >
            Delete
          </Button>
        </>
      }
    >
      {subscription && (
        <div className="border border-white/15 bg-[#08090B] p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-[#F4F3EE]">{subscription.name}</p>
            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-400 mt-0.5">
              {subscription.category}
            </p>
          </div>
          <span className="font-mono tabular-nums text-sm font-semibold text-[#FF8C7A]">
            {formatCurrency(subscription.cost, currency)}/{subscription.billingCycle}
          </span>
        </div>
      )}
    </Modal>
  );
};
