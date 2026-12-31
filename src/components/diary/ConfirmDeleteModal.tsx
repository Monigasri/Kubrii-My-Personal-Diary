import React, { useEffect } from 'react';
import { Trash2, X } from 'lucide-react';
import { Button } from '../ui/Button';

interface ConfirmDeleteModalProps {
  isOpen: boolean;
  entryTitle: string;
  isDeleting?: boolean;
  title?: string;
  description?: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export const ConfirmDeleteModal: React.FC<ConfirmDeleteModalProps> = ({
  isOpen,
  entryTitle,
  isDeleting = false,
  title = 'Delete this diary entry?',
  description,
  confirmLabel = 'Delete Entry',
  cancelLabel = 'Keep Entry',
  onCancel,
  onConfirm,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isDeleting) {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isDeleting, onCancel]);

  if (!isOpen) return null;

  const displayTitle = entryTitle.trim() || 'Untitled entry';

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-dialog-title"
      aria-describedby="delete-dialog-desc"
      onClick={() => {
        if (!isDeleting) onCancel();
      }}
    >
      <div
        className="modal-card"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-card__head">
          <div className="modal-card__icon" aria-hidden="true">
            <Trash2 size={20} strokeWidth={1.6} />
          </div>
          <button
            type="button"
            className="modal-card__close"
            onClick={onCancel}
            disabled={isDeleting}
            aria-label="Close confirmation dialog"
          >
            <X size={17} strokeWidth={1.6} />
          </button>
        </div>

        <h2 id="delete-dialog-title" className="modal-card__title">
          {title}
        </h2>
        <p id="delete-dialog-desc" className="modal-card__desc">
          {description ?? (
            <>
              You are about to permanently remove{' '}
              <strong>“{displayTitle}”</strong> and any attached images from
              your local diary. This action cannot be undone.
            </>
          )}
        </p>

        <div className="modal-card__actions">
          <Button variant="secondary" onClick={onCancel} disabled={isDeleting}>
            {cancelLabel}
          </Button>
          <Button
            variant="primary"
            className="btn--danger"
            onClick={onConfirm}
            disabled={isDeleting}
          >
            <Trash2 size={14} strokeWidth={1.65} />
            <span>{isDeleting ? 'Deleting…' : confirmLabel}</span>
          </Button>
        </div>
      </div>
    </div>
  );
};
