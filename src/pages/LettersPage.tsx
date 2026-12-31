import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Feather,
  FileEdit,
  Loader2,
  Mail,
  PenLine,
  Plus,
  RefreshCw,
  Send,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type { LetterRecord, LetterStatus } from '../types/letter';
import { letterService } from '../services/letterService';
import { formatDisplayDate, formatTimestamp } from '../services/diaryService';
import { getTodayDate } from '../utils/media';
import { PageHeader } from '../components/ui/PageHeader';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Chip } from '../components/ui/Chip';
import { EmptyState } from '../components/ui/EmptyState';
import {
  EnvelopeIllustration,
  TinyFlowerIcon,
} from '../components/illustrations/BotanicalArt';
import { ConfirmDeleteModal } from '../components/diary/ConfirmDeleteModal';

interface LetterDraft {
  id?: string;
  createdAt?: string;
  title: string;
  recipient: string;
  date: string;
  content: string;
  signature: string;
  status: LetterStatus;
}

function createBlankLetterDraft(): LetterDraft {
  return {
    title: '',
    recipient: '',
    date: getTodayDate(),
    content: '',
    signature: '',
    status: 'draft',
  };
}

function draftFromLetter(letter: LetterRecord): LetterDraft {
  return {
    id: letter.id,
    createdAt: letter.createdAt,
    title: letter.title,
    recipient: letter.recipient,
    date: letter.date,
    content: letter.content,
    signature: letter.signature,
    status: letter.status,
  };
}

export const LettersPage: React.FC = () => {
  const [letters, setLetters] = useState<LetterRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<'all' | LetterStatus>('all');
  const [draft, setDraft] = useState<LetterDraft>(() => createBlankLetterDraft());
  const [isSaving, setIsSaving] = useState(false);

  const [readingLetter, setReadingLetter] = useState<LetterRecord | null>(null);
  const [letterToDelete, setLetterToDelete] = useState<LetterRecord | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 3200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const loadLetters = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const loaded = await letterService.listLetters();
      setLetters(loaded);
      setReadingLetter((prev) =>
        prev ? loaded.find((item) => item.id === prev.id) ?? null : null
      );
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? err.message
          : 'Unable to load letters from IndexedDB.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadLetters();
  }, [loadLetters]);

  const filteredLetters = useMemo(() => {
    if (statusFilter === 'all') return letters;
    return letters.filter((item) => item.status === statusFilter);
  }, [letters, statusFilter]);

  const handleNewLetter = () => {
    setReadingLetter(null);
    setDraft(createBlankLetterDraft());
    setActionError(null);
  };

  const handleEditLetter = (letter: LetterRecord) => {
    setReadingLetter(null);
    setDraft(draftFromLetter(letter));
    setActionError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSave = async (targetStatus: LetterStatus) => {
    setActionError(null);
    const hasAnyContent =
      draft.title.trim() !== '' ||
      draft.recipient.trim() !== '' ||
      draft.content.trim() !== '';

    if (!hasAnyContent) {
      setActionError(
        'Please add a title, recipient, or letter content before saving.'
      );
      return;
    }

    setIsSaving(true);
    try {
      const saved = await letterService.saveLetter({
        id: draft.id,
        createdAt: draft.createdAt,
        title: draft.title,
        recipient: draft.recipient,
        date: draft.date,
        content: draft.content,
        signature: draft.signature,
        status: targetStatus,
      });
      const refreshed = await letterService.listLetters();
      setLetters(refreshed);
      setDraft(draftFromLetter(saved));
      if (targetStatus === 'saved') {
        setReadingLetter(saved);
        setNotice(
          draft.id
            ? 'Letter updated in local storage.'
            : 'Letter saved permanently in IndexedDB.'
        );
      } else {
        setNotice('Letter draft saved locally in IndexedDB.');
      }
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Unable to save letter to IndexedDB.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!letterToDelete) return;
    setIsDeleting(true);
    setActionError(null);
    try {
      await letterService.deleteLetter(letterToDelete.id);
      const refreshed = await letterService.listLetters();
      setLetters(refreshed);
      if (readingLetter?.id === letterToDelete.id) {
        setReadingLetter(null);
      }
      if (draft.id === letterToDelete.id) {
        setDraft(createBlankLetterDraft());
      }
      setLetterToDelete(null);
      setNotice('Letter deleted.');
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Unable to delete letter from IndexedDB.'
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const renderBanners = () => (
    <>
      {notice && (
        <div className="diary-banner diary-banner--success" role="status">
          <CheckCircle2 size={16} strokeWidth={1.7} />
          <span>{notice}</span>
          <button
            type="button"
            className="diary-banner__close"
            onClick={() => setNotice(null)}
            aria-label="Dismiss notification"
          >
            <X size={14} />
          </button>
        </div>
      )}
      {actionError && (
        <div className="diary-banner diary-banner--error" role="alert">
          <AlertCircle size={16} strokeWidth={1.7} />
          <span>{actionError}</span>
          <button
            type="button"
            className="diary-banner__close"
            onClick={() => setActionError(null)}
            aria-label="Dismiss error"
          >
            <X size={14} />
          </button>
        </div>
      )}
    </>
  );

  /* -------------------- FULL LETTER READER VIEW -------------------- */
  if (readingLetter) {
    return (
      <div className="page-enter">
        <div className="editor-topbar">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setReadingLetter(null)}
          >
            <ArrowLeft size={15} strokeWidth={1.65} />
            <span>Back to Letters</span>
          </Button>

          <div className="reader-actions">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => handleEditLetter(readingLetter)}
            >
              <PenLine size={14} strokeWidth={1.6} />
              <span>Edit Letter</span>
            </Button>
            <Button
              variant="blush"
              size="sm"
              className="btn--danger-soft"
              onClick={() => setLetterToDelete(readingLetter)}
            >
              <Trash2 size={14} strokeWidth={1.6} />
              <span>Delete</span>
            </Button>
          </div>
        </div>

        {renderBanners()}

        <article className="stationery-sheet paper-surface" style={{ maxWidth: 820, margin: '0 auto' }}>
          <div className="stationery-sheet__inner">
            <div className="stationery-header">
              <div>
                <div className="reader-meta-row" style={{ marginBottom: 10 }}>
                  <Chip variant={readingLetter.status === 'saved' ? 'active' : 'blush'}>
                    {readingLetter.status === 'saved' ? 'Saved Letter' : 'Draft'}
                  </Chip>
                  <span className="editor-meta-pill">
                    <Calendar size={13} strokeWidth={1.55} />
                    <span>{formatDisplayDate(readingLetter.date)}</span>
                  </span>
                </div>
                <h1 className="font-serif" style={{ fontSize: '2.1rem', fontWeight: 600 }}>
                  {readingLetter.title || 'Untitled Letter'}
                </h1>
              </div>

              <div className="stationery-stamp" aria-hidden="true">
                <TinyFlowerIcon size={18} />
                <span>Sealed</span>
              </div>
            </div>

            {readingLetter.recipient && (
              <p className="letter-reader__recipient">
                To {readingLetter.recipient},
              </p>
            )}

            <div className="letter-reader__body">
              {readingLetter.content || 'No letter content written yet.'}
            </div>

            {readingLetter.signature && (
              <p className="letter-reader__signature">
                — {readingLetter.signature}
              </p>
            )}

            <div className="stationery-footer">
              <div className="wax-seal-mark">
                <span className="wax-seal" aria-hidden="true">
                  <TinyFlowerIcon size={15} />
                </span>
                <span>Updated {formatTimestamp(readingLetter.updatedAt)}</span>
              </div>
            </div>
          </div>
        </article>

        <ConfirmDeleteModal
          isOpen={Boolean(letterToDelete)}
          entryTitle={letterToDelete?.title || 'Untitled Letter'}
          title="Delete this letter?"
          description={
            <>
              You are about to permanently remove{' '}
              <strong>“{letterToDelete?.title || 'Untitled Letter'}”</strong>{' '}
              from your local stationery archive.
            </>
          }
          confirmLabel="Delete Letter"
          cancelLabel="Keep Letter"
          isDeleting={isDeleting}
          onCancel={() => setLetterToDelete(null)}
          onConfirm={() => void handleConfirmDelete()}
        />
      </div>
    );
  }

  /* -------------------- COMPOSER + LETTER BOX VIEW -------------------- */
  return (
    <div className="page-enter">
      <PageHeader
        eyebrow="Stationery Desk"
        title="Letters"
        subtitle="Write unhurried letters and drafts on quiet stationery — saved locally in IndexedDB."
        actions={
          <Button variant="primary" size="lg" onClick={handleNewLetter}>
            <Plus size={16} strokeWidth={1.7} />
            <span>New Letter</span>
          </Button>
        }
      />

      {renderBanners()}

      <div className="letters-layout">
        {/* Left: Editable Stationery Composer */}
        <section
          className="stationery-sheet paper-surface"
          aria-label="Letter stationery composer"
        >
          <div className="stationery-sheet__inner">
            <div className="stationery-header">
              <div style={{ flex: 1, minWidth: 0 }}>
                <p
                  style={{
                    fontSize: '0.68rem',
                    fontWeight: 600,
                    letterSpacing: '0.16em',
                    textTransform: 'uppercase',
                    color: 'var(--color-deep-purple)',
                    marginBottom: 6,
                  }}
                >
                  {draft.id ? 'Editing Letter' : 'Kubrii Correspondence'}
                </p>
                <input
                  type="text"
                  className="stationery-title-input"
                  placeholder="Letter title..."
                  aria-label="Letter title"
                  value={draft.title}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, title: e.target.value }))
                  }
                />
              </div>

              <div className="stationery-stamp" aria-hidden="true">
                <TinyFlowerIcon size={18} />
                <span>Stamp</span>
              </div>
            </div>

            <div className="stationery-field">
              <label htmlFor="letter-date" className="stationery-field__label">
                Date
              </label>
              <input
                id="letter-date"
                type="date"
                className="stationery-field__input"
                value={draft.date}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, date: e.target.value }))
                }
              />
            </div>

            <div className="stationery-field">
              <label htmlFor="letter-recipient" className="stationery-field__label">
                To
              </label>
              <input
                id="letter-recipient"
                type="text"
                className="stationery-field__input"
                placeholder="Recipient..."
                value={draft.recipient}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, recipient: e.target.value }))
                }
              />
            </div>

            <div
              className="ruled-paper"
              style={{ borderRadius: 8, padding: '4px 6px', marginTop: 8 }}
            >
              <textarea
                className="stationery-body"
                placeholder="Write your letter here..."
                aria-label="Letter content"
                value={draft.content}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, content: e.target.value }))
                }
              />
            </div>

            <div className="stationery-field" style={{ marginTop: 14 }}>
              <label htmlFor="letter-signature" className="stationery-field__label">
                Signed
              </label>
              <input
                id="letter-signature"
                type="text"
                className="stationery-field__input"
                placeholder="Your signature..."
                value={draft.signature}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, signature: e.target.value }))
                }
              />
            </div>

            <div className="stationery-footer">
              <div className="wax-seal-mark">
                <span className="wax-seal" aria-hidden="true">
                  <TinyFlowerIcon size={15} />
                </span>
                <span>
                  {draft.id
                    ? draft.status === 'saved'
                      ? 'Saved letter'
                      : 'Saved draft'
                    : 'Unsaved letter'}
                </span>
              </div>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleNewLetter}
                  disabled={isSaving}
                >
                  Clear
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => void handleSave('draft')}
                  disabled={isSaving}
                >
                  <FileEdit size={13} strokeWidth={1.6} />
                  <span>{isSaving ? 'Saving…' : 'Save Draft'}</span>
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => void handleSave('saved')}
                  disabled={isSaving}
                >
                  <Send size={13} strokeWidth={1.6} />
                  <span>{isSaving ? 'Saving…' : 'Save Letter'}</span>
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Right: Letter Box Archive */}
        <div className="letters-stack">
          <Card>
            <CardHeader
              title="Letter Box"
              subtitle="Your saved letters & drafts"
              action={
                <Chip variant="muted">
                  <Sparkles size={11} strokeWidth={1.6} />
                  <span>
                    {letters.length}{' '}
                    {letters.length === 1 ? 'letter' : 'letters'}
                  </span>
                </Chip>
              }
            />

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
              <button
                type="button"
                className={`chip ${statusFilter === 'all' ? 'chip--active' : ''}`}
                onClick={() => setStatusFilter('all')}
              >
                All ({letters.length})
              </button>
              <button
                type="button"
                className={`chip ${statusFilter === 'saved' ? 'chip--active' : ''}`}
                onClick={() => setStatusFilter('saved')}
              >
                Saved ({letters.filter((l) => l.status === 'saved').length})
              </button>
              <button
                type="button"
                className={`chip ${statusFilter === 'draft' ? 'chip--active' : ''}`}
                onClick={() => setStatusFilter('draft')}
              >
                Drafts ({letters.filter((l) => l.status === 'draft').length})
              </button>
            </div>

            {isLoading ? (
              <div className="diary-state-shell" role="status" style={{ padding: '2rem' }}>
                <Loader2 size={24} strokeWidth={1.6} className="spin-icon" />
                <p className="diary-state-shell__text">Opening letter box…</p>
              </div>
            ) : loadError ? (
              <div className="diary-state-shell diary-state-shell--error" role="alert" style={{ padding: '2rem' }}>
                <AlertCircle size={24} strokeWidth={1.6} />
                <p className="diary-state-shell__text">{loadError}</p>
                <Button variant="primary" size="sm" onClick={() => void loadLetters()}>
                  <RefreshCw size={14} />
                  <span>Retry</span>
                </Button>
              </div>
            ) : filteredLetters.length === 0 ? (
              <EmptyState
                compact
                illustration={<EnvelopeIllustration size={102} />}
                title={
                  letters.length === 0
                    ? 'No letters written yet'
                    : 'No letters in this filter'
                }
                description={
                  letters.length === 0
                    ? 'Compose a letter or draft on the stationery sheet to save it here.'
                    : 'Switch filters to view your other letters or drafts.'
                }
                action={
                  letters.length === 0 ? (
                    <Button variant="secondary" size="sm" onClick={handleNewLetter}>
                      <Feather size={14} strokeWidth={1.6} />
                      <span>Start Writing</span>
                    </Button>
                  ) : undefined
                }
              />
            ) : null}
          </Card>

          {!isLoading &&
            !loadError &&
            filteredLetters.map((letter) => (
              <article key={letter.id} className="envelope-card">
                <button
                  type="button"
                  className="envelope-card__main"
                  onClick={() => setReadingLetter(letter)}
                >
                  <div className="envelope-card__icon">
                    <Mail size={19} strokeWidth={1.55} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <h3 className="envelope-card__title">
                      {letter.title || 'Untitled Letter'}
                    </h3>
                    <p className="envelope-card__meta">
                      {letter.recipient ? `To ${letter.recipient} · ` : ''}
                      {formatDisplayDate(letter.date)}
                    </p>
                  </div>
                </button>

                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Chip variant={letter.status === 'saved' ? 'active' : 'blush'}>
                    {letter.status === 'saved' ? 'Saved' : 'Draft'}
                  </Chip>
                  <button
                    type="button"
                    className="diary-icon-action"
                    onClick={() => handleEditLetter(letter)}
                    title="Edit letter"
                    aria-label={`Edit ${letter.title || 'Untitled Letter'}`}
                  >
                    <PenLine size={14} strokeWidth={1.6} />
                  </button>
                  <button
                    type="button"
                    className="diary-icon-action diary-icon-action--danger"
                    onClick={() => setLetterToDelete(letter)}
                    title="Delete letter"
                    aria-label={`Delete ${letter.title || 'Untitled Letter'}`}
                  >
                    <Trash2 size={14} strokeWidth={1.6} />
                  </button>
                </div>
              </article>
            ))}
        </div>
      </div>

      <ConfirmDeleteModal
        isOpen={Boolean(letterToDelete)}
        entryTitle={letterToDelete?.title || 'Untitled Letter'}
        title="Delete this letter?"
        description={
          <>
            You are about to permanently remove{' '}
            <strong>“{letterToDelete?.title || 'Untitled Letter'}”</strong> from
            your local stationery archive.
          </>
        }
        confirmLabel="Delete Letter"
        cancelLabel="Keep Letter"
        isDeleting={isDeleting}
        onCancel={() => setLetterToDelete(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
};
