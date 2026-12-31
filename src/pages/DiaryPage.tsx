import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  Calendar,
  CheckCircle2,
  Feather,
  FileEdit,
  FolderOpen,
  ImagePlus,
  Loader2,
  PenLine,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  DIARY_CATEGORIES,
  type DiaryAttachment,
  type DiaryEntry,
  type DiaryFilter,
  type DiaryStatus,
} from '../types/diary';
import {
  diaryService,
  extractPlainText,
  formatDisplayDate,
  formatFileSize,
  formatTimestamp,
  getTodayIsoDate,
  getWordCount,
  readImageFileAsAttachment,
} from '../services/diaryService';
import { PageHeader } from '../components/ui/PageHeader';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { EmptyDiaryIllustration } from '../components/illustrations/BotanicalArt';
import { RichTextEditor } from '../components/diary/RichTextEditor';
import { DiaryEntryReader } from '../components/diary/DiaryEntryReader';
import { ConfirmDeleteModal } from '../components/diary/ConfirmDeleteModal';

type DiaryView = 'list' | 'editor' | 'reader';

interface DiaryPageProps {
  mode: 'list' | 'editor';
  newEntrySignal?: number;
  onModeChange: (mode: 'list' | 'editor') => void;
}

interface EditorDraft {
  id?: string;
  createdAt?: string;
  title: string;
  date: string;
  category: string;
  contentHtml: string;
  attachments: DiaryAttachment[];
  status: DiaryStatus;
}

function createBlankDraft(): EditorDraft {
  return {
    title: '',
    date: getTodayIsoDate(),
    category: DIARY_CATEGORIES[0],
    contentHtml: '',
    attachments: [],
    status: 'draft',
  };
}

function draftFromEntry(entry: DiaryEntry): EditorDraft {
  return {
    id: entry.id,
    createdAt: entry.createdAt,
    title: entry.title,
    date: entry.date,
    category: entry.category,
    contentHtml: entry.contentHtml,
    attachments: entry.attachments,
    status: entry.status,
  };
}

const DEFAULT_FILTER: DiaryFilter = {
  query: '',
  category: 'all',
  date: '',
  status: 'all',
};

export const DiaryPage: React.FC<DiaryPageProps> = ({
  mode,
  newEntrySignal = 0,
  onModeChange,
}) => {
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [view, setView] = useState<DiaryView>(mode);
  const [selectedEntry, setSelectedEntry] = useState<DiaryEntry | null>(null);
  const [draft, setDraft] = useState<EditorDraft>(() => createBlankDraft());
  const [editorSessionKey, setEditorSessionKey] = useState<string>(() => `new-${Date.now()}`);
  const [isSaving, setIsSaving] = useState(false);

  const [filter, setFilter] = useState<DiaryFilter>(DEFAULT_FILTER);

  const [entryToDelete, setEntryToDelete] = useState<DiaryEntry | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const suppressModeSyncRef = useRef(false);

  // Show temporary notice banner
  const showNotice = useCallback((message: string) => {
    setNotice(message);
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 3200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  // Load entries from IndexedDB
  const loadEntries = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const loaded = await diaryService.listEntries();
      setEntries(loaded);
      setSelectedEntry((prev) =>
        prev ? loaded.find((item) => item.id === prev.id) ?? null : null
      );
    } catch (error) {
      setLoadError(
        error instanceof Error
          ? error.message
          : 'Unable to load diary entries from IndexedDB.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadEntries();
  }, [loadEntries]);

  const syncParentMode = useCallback(
    (nextMode: 'list' | 'editor') => {
      if (nextMode !== mode) {
        suppressModeSyncRef.current = true;
        onModeChange(nextMode);
      }
    },
    [mode, onModeChange]
  );

  // Keep local view synced when parent navigates externally (e.g. clicking sidebar)
  useEffect(() => {
    if (suppressModeSyncRef.current) {
      suppressModeSyncRef.current = false;
      return;
    }
    if (mode === 'list' && view !== 'list') {
      setView('list');
      setActionError(null);
    } else if (mode === 'editor' && view === 'list') {
      setDraft(createBlankDraft());
      setEditorSessionKey(`new-${Date.now()}`);
      setActionError(null);
      setView('editor');
    }
  }, [mode]); // eslint-disable-line react-hooks/exhaustive-deps

  // Reset editor cleanly when triggered via global New Entry button
  const lastSignalRef = useRef(newEntrySignal);
  useEffect(() => {
    if (newEntrySignal !== lastSignalRef.current) {
      lastSignalRef.current = newEntrySignal;
      setDraft(createBlankDraft());
      setEditorSessionKey(`new-${Date.now()}-${newEntrySignal}`);
      setActionError(null);
      setView('editor');
    }
  }, [newEntrySignal]);

  const filteredEntries = useMemo(
    () => diaryService.filterEntries(entries, filter),
    [entries, filter]
  );

  const hasActiveFilter =
    filter.query.trim() !== '' ||
    filter.category !== 'all' ||
    filter.date !== '' ||
    filter.status !== 'all';

  const savedCount = useMemo(
    () => entries.filter((e) => e.status === 'saved').length,
    [entries]
  );
  const draftCount = useMemo(
    () => entries.filter((e) => e.status === 'draft').length,
    [entries]
  );

  const liveWordCount = useMemo(
    () => getWordCount(extractPlainText(draft.contentHtml)),
    [draft.contentHtml]
  );

  const openNewEntry = () => {
    setDraft(createBlankDraft());
    setEditorSessionKey(`new-${Date.now()}`);
    setActionError(null);
    setView('editor');
    syncParentMode('editor');
  };

  const openEditEntry = (entry: DiaryEntry) => {
    setDraft(draftFromEntry(entry));
    setEditorSessionKey(`edit-${entry.id}-${Date.now()}`);
    setActionError(null);
    setView('editor');
    syncParentMode('editor');
  };

  const openReadEntry = (entry: DiaryEntry) => {
    setSelectedEntry(entry);
    setActionError(null);
    setView('reader');
    syncParentMode('list');
  };

  const returnToList = () => {
    setActionError(null);
    setView('list');
    syncParentMode('list');
  };

  const handleSave = async (targetStatus: DiaryStatus) => {
    setActionError(null);

    const plainText = extractPlainText(draft.contentHtml);
    const hasContent =
      draft.title.trim() !== '' ||
      plainText !== '' ||
      draft.attachments.length > 0;

    if (!hasContent) {
      setActionError(
        targetStatus === 'saved'
          ? 'Please add a title, some writing, or an image before saving your entry.'
          : 'Write a few words, add a title, or attach an image before saving a draft.'
      );
      return;
    }

    setIsSaving(true);
    try {
      const saved = await diaryService.saveEntry({
        id: draft.id,
        createdAt: draft.createdAt,
        title: draft.title,
        date: draft.date,
        category: draft.category,
        contentHtml: draft.contentHtml,
        attachments: draft.attachments,
        status: targetStatus,
      });

      const refreshed = await diaryService.listEntries();
      setEntries(refreshed);
      setSelectedEntry(saved);
      setDraft(draftFromEntry(saved));

      if (targetStatus === 'saved') {
        showNotice(
          draft.id
            ? 'Diary entry updated in local storage.'
            : 'Diary entry saved permanently in IndexedDB.'
        );
        setView('reader');
        syncParentMode('list');
      } else {
        showNotice('Draft saved locally in IndexedDB.');
      }
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : 'Unable to save diary entry to IndexedDB.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!entryToDelete) return;
    setIsDeleting(true);
    setActionError(null);
    try {
      await diaryService.deleteEntry(entryToDelete.id);
      const refreshed = await diaryService.listEntries();
      setEntries(refreshed);
      if (selectedEntry?.id === entryToDelete.id) {
        setSelectedEntry(null);
      }
      if (draft.id === entryToDelete.id) {
        setDraft(createBlankDraft());
      }
      const deletedId = entryToDelete.id;
      setEntryToDelete(null);
      showNotice('Diary entry deleted.');
      if (view === 'reader' || (view === 'editor' && draft.id === deletedId)) {
        setView('list');
        syncParentMode('list');
      }
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : 'Unable to delete entry from IndexedDB.'
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const handleAttachImages = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setActionError(null);

    const results: DiaryAttachment[] = [];
    const errors: string[] = [];

    for (const file of Array.from(files)) {
      try {
        const attachment = await readImageFileAsAttachment(file);
        results.push(attachment);
      } catch (err) {
        errors.push(
          err instanceof Error ? err.message : `Could not attach "${file.name}".`
        );
      }
    }

    if (results.length > 0) {
      setDraft((prev) => ({
        ...prev,
        attachments: [...prev.attachments, ...results],
      }));
    }

    if (errors.length > 0) {
      setActionError(errors.join(' '));
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRemoveAttachment = (attachmentId: string) => {
    setDraft((prev) => ({
      ...prev,
      attachments: prev.attachments.filter((item) => item.id !== attachmentId),
    }));
  };

  const handleDropImages = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    void handleAttachImages(event.dataTransfer.files);
  };

  const renderFeedbackBanners = () => (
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

  /* -------------------- READER VIEW -------------------- */
  if (view === 'reader' && selectedEntry) {
    return (
      <>
        {renderFeedbackBanners()}
        <DiaryEntryReader
          entry={selectedEntry}
          onBack={returnToList}
          onEdit={openEditEntry}
          onDelete={(entry) => setEntryToDelete(entry)}
        />
        <ConfirmDeleteModal
          isOpen={Boolean(entryToDelete)}
          entryTitle={entryToDelete?.title ?? ''}
          isDeleting={isDeleting}
          onCancel={() => setEntryToDelete(null)}
          onConfirm={() => void handleConfirmDelete()}
        />
      </>
    );
  }

  /* -------------------- EDITOR VIEW -------------------- */
  if (view === 'editor') {
    const isEditingExisting = Boolean(draft.id);

    return (
      <div className="page-enter">
        <div className="editor-topbar">
          <Button variant="ghost" size="sm" onClick={returnToList}>
            <ArrowLeft size={15} strokeWidth={1.6} />
            <span>Back to My Diary</span>
          </Button>

          <div className="segmented" role="tablist" aria-label="Diary view switcher">
            <button
              type="button"
              role="tab"
              aria-selected={false}
              className="segmented__item"
              onClick={returnToList}
            >
              <BookOpen size={13} strokeWidth={1.6} />
              <span>Listing</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={true}
              className="segmented__item segmented__item--active"
            >
              <PenLine size={13} strokeWidth={1.6} />
              <span>{isEditingExisting ? 'Editing' : 'Editor'}</span>
            </button>
          </div>

          <div className="editor-status">
            <span
              className={`editor-status__dot ${
                draft.status === 'saved' ? 'editor-status__dot--saved' : ''
              }`}
              aria-hidden="true"
            />
            <span>
              {isEditingExisting
                ? draft.status === 'saved'
                  ? 'Saved entry'
                  : 'Saved draft'
                : 'New entry'}
            </span>
          </div>
        </div>

        {renderFeedbackBanners()}

        <article className="editor-sheet" aria-label="Diary entry editor">
          {/* Editable Title, Date & Category header */}
          <div className="editor-sheet__header">
            <div className="editor-date-row">
              <label className="editor-meta-pill editor-meta-pill--input">
                <Calendar size={13} strokeWidth={1.6} />
                <span className="sr-only">Entry date</span>
                <input
                  type="date"
                  value={draft.date}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, date: e.target.value }))
                  }
                  className="editor-inline-field"
                />
              </label>

              <label className="editor-meta-pill editor-meta-pill--input">
                <FolderOpen size={13} strokeWidth={1.6} />
                <span className="sr-only">Entry category</span>
                <select
                  value={draft.category}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, category: e.target.value }))
                  }
                  className="editor-inline-field"
                >
                  {DIARY_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <input
              type="text"
              className="editor-title-input"
              placeholder="Untitled entry..."
              aria-label="Diary entry title"
              value={draft.title}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, title: e.target.value }))
              }
            />
          </div>

          {/* Functional Rich-Text Toolbar & Editable Canvas */}
          <RichTextEditor
            editorKey={editorSessionKey}
            initialHtml={draft.contentHtml}
            onChange={(html) =>
              setDraft((prev) => ({ ...prev, contentHtml: html }))
            }
            onAttachImageClick={() => fileInputRef.current?.click()}
          />

          {/* Hidden multi-image file picker */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="sr-only"
            onChange={(e) => void handleAttachImages(e.target.files)}
          />

          {/* Image attachments drop slot & previews */}
          <div className="editor-attachments-section">
            <div
              className="editor-attachment-slot"
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDropImages}
            >
              <div className="editor-attachment-slot__left">
                <div className="editor-attachment-slot__icon">
                  <ImagePlus size={20} strokeWidth={1.55} />
                </div>
                <div>
                  <p className="editor-attachment-slot__title">
                    Attach photographs or keepsakes
                  </p>
                  <p className="editor-attachment-slot__sub">
                    Drop images here or choose files · Stored locally in IndexedDB (max 8 MB each)
                  </p>
                </div>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
              >
                <ImagePlus size={14} strokeWidth={1.6} />
                <span>Choose Images</span>
              </Button>
            </div>

            {draft.attachments.length > 0 && (
              <div className="editor-attachment-grid">
                {draft.attachments.map((attachment) => (
                  <div key={attachment.id} className="editor-attachment-card">
                    <div className="editor-attachment-card__thumb">
                      <img src={attachment.dataUrl} alt={attachment.name} />
                      <button
                        type="button"
                        className="editor-attachment-card__remove"
                        onClick={() => handleRemoveAttachment(attachment.id)}
                        aria-label={`Remove ${attachment.name}`}
                      >
                        <X size={13} strokeWidth={2} />
                      </button>
                    </div>
                    <div className="editor-attachment-card__meta">
                      <span className="editor-attachment-card__name">
                        {attachment.name}
                      </span>
                      <span className="editor-attachment-card__size">
                        {formatFileSize(attachment.size)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Save Draft, Save Entry & Cancel actions */}
          <div className="editor-footer">
            <span className="editor-footer__note">
              {liveWordCount} {liveWordCount === 1 ? 'word' : 'words'}
              {draft.attachments.length > 0
                ? ` · ${draft.attachments.length} ${
                    draft.attachments.length === 1 ? 'image' : 'images'
                  }`
                : ''}
            </span>

            <div className="editor-footer__actions">
              <Button variant="ghost" onClick={returnToList} disabled={isSaving}>
                Cancel
              </Button>
              <Button
                variant="secondary"
                onClick={() => void handleSave('draft')}
                disabled={isSaving}
              >
                <FileEdit size={14} strokeWidth={1.6} />
                <span>{isSaving ? 'Saving…' : 'Save Draft'}</span>
              </Button>
              <Button
                variant="primary"
                onClick={() => void handleSave('saved')}
                disabled={isSaving}
              >
                <Feather size={14} strokeWidth={1.6} />
                <span>
                  {isSaving
                    ? 'Saving…'
                    : isEditingExisting && draft.status === 'saved'
                    ? 'Update Entry'
                    : 'Save Entry'}
                </span>
              </Button>
            </div>
          </div>
        </article>

        <ConfirmDeleteModal
          isOpen={Boolean(entryToDelete)}
          entryTitle={entryToDelete?.title ?? ''}
          isDeleting={isDeleting}
          onCancel={() => setEntryToDelete(null)}
          onConfirm={() => void handleConfirmDelete()}
        />
      </div>
    );
  }

  /* -------------------- LISTING VIEW -------------------- */
  return (
    <div className="page-enter">
      <PageHeader
        eyebrow="Personal Pages"
        title="My Diary"
        subtitle="Write, organize, and revisit your pages — saved privately on this device with IndexedDB."
        actions={
          <>
            <div className="segmented" role="tablist" aria-label="Diary view switcher">
              <button
                type="button"
                role="tab"
                aria-selected={true}
                className="segmented__item segmented__item--active"
              >
                <BookOpen size={13} strokeWidth={1.6} />
                <span>Listing</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={false}
                className="segmented__item"
                onClick={openNewEntry}
              >
                <PenLine size={13} strokeWidth={1.6} />
                <span>Editor</span>
              </button>
            </div>

            <Button variant="primary" size="lg" onClick={openNewEntry}>
              <Plus size={17} strokeWidth={1.7} />
              <span>New Entry</span>
            </Button>
          </>
        }
      />

      {renderFeedbackBanners()}

      {/* Working Search, Category & Date Filters */}
      <div className="diary-toolbar" aria-label="Search and filter diary entries">
        <div className="input-shell">
          <Search size={16} strokeWidth={1.6} />
          <input
            type="text"
            className="input-shell__field"
            placeholder="Search by title or content..."
            aria-label="Search diary entries"
            value={filter.query}
            onChange={(e) =>
              setFilter((prev) => ({ ...prev, query: e.target.value }))
            }
          />
          {filter.query && (
            <button
              type="button"
              className="input-shell__clear"
              onClick={() => setFilter((prev) => ({ ...prev, query: '' }))}
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <label className="select-pill select-pill--interactive">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <FolderOpen size={14} strokeWidth={1.55} />
            <span className="sr-only">Filter by category</span>
            <select
              value={filter.category}
              onChange={(e) =>
                setFilter((prev) => ({ ...prev, category: e.target.value }))
              }
              className="select-pill__native"
            >
              <option value="all">All Categories</option>
              {DIARY_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </span>
        </label>

        <label className="select-pill select-pill--interactive">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <Calendar size={14} strokeWidth={1.55} />
            <span className="sr-only">Filter by date</span>
            <input
              type="date"
              value={filter.date}
              onChange={(e) =>
                setFilter((prev) => ({ ...prev, date: e.target.value }))
              }
              className="select-pill__native"
              aria-label="Filter by date"
            />
          </span>
          {filter.date && (
            <button
              type="button"
              className="input-shell__clear"
              onClick={(e) => {
                e.preventDefault();
                setFilter((prev) => ({ ...prev, date: '' }));
              }}
              aria-label="Clear date filter"
            >
              <X size={13} />
            </button>
          )}
        </label>
      </div>

      {/* Category & Status Filter Pills */}
      <div className="diary-filter-bar">
        <div className="diary-filter-pills" aria-label="Category filter chips">
          <button
            type="button"
            className={`chip ${filter.category === 'all' ? 'chip--active' : ''}`}
            onClick={() => setFilter((prev) => ({ ...prev, category: 'all' }))}
          >
            All Pages
          </button>
          {DIARY_CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              className={`chip ${filter.category === category ? 'chip--active' : ''}`}
              onClick={() => setFilter((prev) => ({ ...prev, category }))}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="diary-status-filters" aria-label="Status filters">
          <button
            type="button"
            className={`chip ${filter.status === 'all' ? 'chip--active' : ''}`}
            onClick={() => setFilter((prev) => ({ ...prev, status: 'all' }))}
          >
            All ({entries.length})
          </button>
          <button
            type="button"
            className={`chip ${filter.status === 'saved' ? 'chip--active' : ''}`}
            onClick={() => setFilter((prev) => ({ ...prev, status: 'saved' }))}
          >
            Saved ({savedCount})
          </button>
          <button
            type="button"
            className={`chip ${filter.status === 'draft' ? 'chip--active' : ''}`}
            onClick={() => setFilter((prev) => ({ ...prev, status: 'draft' }))}
          >
            Drafts ({draftCount})
          </button>
        </div>
      </div>

      {/* Loading State */}
      {isLoading ? (
        <div className="diary-state-shell" role="status">
          <Loader2 size={28} strokeWidth={1.6} className="spin-icon" />
          <p className="diary-state-shell__text">Opening your diary…</p>
        </div>
      ) : loadError ? (
        /* Database Error State */
        <div className="diary-state-shell diary-state-shell--error" role="alert">
          <AlertCircle size={28} strokeWidth={1.6} />
          <h2 className="font-serif" style={{ fontSize: '1.5rem' }}>
            Could not open local diary
          </h2>
          <p className="diary-state-shell__text">{loadError}</p>
          <Button variant="primary" size="sm" onClick={() => void loadEntries()}>
            <RefreshCw size={14} strokeWidth={1.6} />
            <span>Try Again</span>
          </Button>
        </div>
      ) : entries.length === 0 ? (
        /* First-time Empty State (zero entries stored) */
        <div className="diary-empty-shell">
          <EmptyState
            illustration={<EmptyDiaryIllustration size={156} />}
            title="Your diary awaits its first page"
            description="No entries have been saved yet. Everything you write is kept privately on this device and stays here across refreshes."
            action={
              <Button variant="primary" onClick={openNewEntry}>
                <Feather size={15} strokeWidth={1.6} />
                <span>Write First Entry</span>
              </Button>
            }
          />

          <div className="diary-ghost-hints" aria-hidden="true">
            {[1, 2, 3].map((slot) => (
              <div key={slot} className="ghost-entry-card">
                <div className="ghost-line ghost-line--short" />
                <div className="ghost-line ghost-line--title" />
                <div className="ghost-line ghost-line--body" />
                <div className="ghost-line ghost-line--body-end" />
              </div>
            ))}
          </div>
        </div>
      ) : filteredEntries.length === 0 ? (
        /* Empty Filter Results State */
        <div className="diary-empty-shell">
          <EmptyState
            compact
            illustration={<EmptyDiaryIllustration size={120} />}
            title="No matching entries found"
            description="Try adjusting your search words, category, date, or status filter."
            action={
              hasActiveFilter ? (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setFilter(DEFAULT_FILTER)}
                >
                  <X size={14} strokeWidth={1.6} />
                  <span>Clear Filters</span>
                </Button>
              ) : undefined
            }
          />
        </div>
      ) : (
        /* Saved & Draft Entries Grid */
        <div className="diary-entries-grid">
          {filteredEntries.map((entry) => {
            const excerpt =
              entry.contentText.length > 160
                ? `${entry.contentText.slice(0, 160).trim()}…`
                : entry.contentText;
            const firstImage = entry.attachments[0];

            return (
              <article key={entry.id} className="diary-entry-card">
                <button
                  type="button"
                  className="diary-entry-card__main"
                  onClick={() => openReadEntry(entry)}
                >
                  {firstImage && (
                    <div className="diary-entry-card__cover">
                      <img src={firstImage.dataUrl} alt={firstImage.name} />
                      {entry.attachments.length > 1 && (
                        <span className="diary-entry-card__photo-count">
                          +{entry.attachments.length - 1}
                        </span>
                      )}
                    </div>
                  )}

                  <div className="diary-entry-card__meta">
                    <span className="diary-entry-card__date">
                      {formatDisplayDate(entry.date)}
                    </span>
                    <span
                      className={`chip chip--tiny ${
                        entry.status === 'saved' ? 'chip--active' : 'chip--blush'
                      }`}
                    >
                      {entry.status === 'saved' ? 'Saved' : 'Draft'}
                    </span>
                  </div>

                  <h2 className="diary-entry-card__title">
                    {entry.title || 'Untitled entry'}
                  </h2>

                  <p className="diary-entry-card__excerpt">
                    {excerpt ||
                      (entry.attachments.length > 0
                        ? 'Image attachment entry — open to view.'
                        : 'Blank entry — open to continue writing.')}
                  </p>
                </button>

                <div className="diary-entry-card__footer">
                  <div className="diary-entry-card__tags">
                    <span className="diary-entry-card__category">
                      {entry.category}
                    </span>
                    <span className="diary-entry-card__updated">
                      {formatTimestamp(entry.updatedAt)}
                    </span>
                  </div>

                  <div className="diary-entry-card__actions">
                    <button
                      type="button"
                      className="diary-icon-action"
                      onClick={() => openEditEntry(entry)}
                      title="Edit entry"
                      aria-label={`Edit ${entry.title || 'Untitled entry'}`}
                    >
                      <PenLine size={15} strokeWidth={1.6} />
                    </button>
                    <button
                      type="button"
                      className="diary-icon-action diary-icon-action--danger"
                      onClick={() => setEntryToDelete(entry)}
                      title="Delete entry"
                      aria-label={`Delete ${entry.title || 'Untitled entry'}`}
                    >
                      <Trash2 size={15} strokeWidth={1.6} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ConfirmDeleteModal
        isOpen={Boolean(entryToDelete)}
        entryTitle={entryToDelete?.title ?? ''}
        isDeleting={isDeleting}
        onCancel={() => setEntryToDelete(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
};
