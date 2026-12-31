import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ImagePlus,
  Loader2,
  PenLine,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  MEMORY_CATEGORIES,
  type MemoryInput,
  type MemoryItem,
} from '../types/memory';
import { memoryService } from '../services/memoryService';
import { formatDisplayDate } from '../services/diaryService';
import { PageHeader } from '../components/ui/PageHeader';
import { Button } from '../components/ui/Button';
import { Chip } from '../components/ui/Chip';
import { EmptyState } from '../components/ui/EmptyState';
import { ConfirmDeleteModal } from '../components/diary/ConfirmDeleteModal';
import { MemoryFormModal } from '../components/memories/MemoryFormModal';
import { MemoryDetailView } from '../components/memories/MemoryDetailView';

const SCRAPBOOK_PROPORTIONS = [
  'portrait',
  'landscape',
  'square',
  'tall',
  'wide',
] as const;

export const MemoriesPage: React.FC = () => {
  const [memories, setMemories] = useState<MemoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [selectedMemory, setSelectedMemory] = useState<MemoryItem | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingMemory, setEditingMemory] = useState<MemoryItem | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [memoryToDelete, setMemoryToDelete] = useState<MemoryItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 3200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const loadMemories = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const loaded = await memoryService.listMemories();
      setMemories(loaded);
      setSelectedMemory((prev) =>
        prev ? loaded.find((item) => item.id === prev.id) ?? null : null
      );
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? err.message
          : 'Unable to load memories from IndexedDB.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadMemories();
  }, [loadMemories]);

  const filteredMemories = useMemo(
    () =>
      memoryService.filterMemories(memories, {
        query: searchQuery,
        category: categoryFilter,
      }),
    [memories, searchQuery, categoryFilter]
  );

  const totalPhotoCount = useMemo(
    () => memories.reduce((sum, item) => sum + item.photos.length, 0),
    [memories]
  );

  const handleOpenNew = () => {
    setEditingMemory(null);
    setActionError(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (memory: MemoryItem) => {
    setEditingMemory(memory);
    setActionError(null);
    setIsFormOpen(true);
  };

  const handleSaveMemory = async (input: MemoryInput) => {
    setIsSaving(true);
    setActionError(null);
    try {
      const saved = await memoryService.saveMemory(input);
      const refreshed = await memoryService.listMemories();
      setMemories(refreshed);
      if (selectedMemory?.id === saved.id) {
        setSelectedMemory(saved);
      }
      setIsFormOpen(false);
      setEditingMemory(null);
      setNotice(
        input.id
          ? 'Memory updated in local storage.'
          : 'Memory saved permanently in IndexedDB.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!memoryToDelete) return;
    setIsDeleting(true);
    setActionError(null);
    try {
      await memoryService.deleteMemory(memoryToDelete.id);
      const refreshed = await memoryService.listMemories();
      setMemories(refreshed);
      if (selectedMemory?.id === memoryToDelete.id) {
        setSelectedMemory(null);
      }
      setMemoryToDelete(null);
      setNotice('Memory deleted.');
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Unable to delete memory from IndexedDB.'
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

  if (selectedMemory) {
    return (
      <>
        {renderBanners()}
        <MemoryDetailView
          memory={selectedMemory}
          onBack={() => setSelectedMemory(null)}
          onEdit={handleOpenEdit}
          onDelete={(item) => setMemoryToDelete(item)}
        />
        <MemoryFormModal
          isOpen={isFormOpen}
          editingMemory={editingMemory}
          isSaving={isSaving}
          onCancel={() => {
            setIsFormOpen(false);
            setEditingMemory(null);
          }}
          onSave={handleSaveMemory}
        />
        <ConfirmDeleteModal
          isOpen={Boolean(memoryToDelete)}
          entryTitle={memoryToDelete?.title ?? ''}
          title="Delete this memory?"
          description={
            <>
              You are about to permanently remove{' '}
              <strong>“{memoryToDelete?.title || 'Untitled memory'}”</strong> and
              all its photographs from IndexedDB (and unlink it from any
              collections).
            </>
          }
          confirmLabel="Delete Memory"
          cancelLabel="Keep Memory"
          isDeleting={isDeleting}
          onCancel={() => setMemoryToDelete(null)}
          onConfirm={() => void handleConfirmDelete()}
        />
      </>
    );
  }

  return (
    <div className="page-enter">
      <PageHeader
        eyebrow="Scrapbook Gallery"
        title="Memories"
        subtitle="Gather photographs, dates, and brief notes inside a keepsake album saved locally in IndexedDB."
        actions={
          <Button variant="primary" size="lg" onClick={handleOpenNew}>
            <Plus size={16} strokeWidth={1.7} />
            <span>Add Memory</span>
          </Button>
        }
      />

      {renderBanners()}

      {/* Search & Category Filter Toolbar */}
      <div className="memories-controls">
        <div className="input-shell" style={{ maxWidth: 340, flex: '1 1 240px' }}>
          <Search size={16} strokeWidth={1.6} />
          <input
            type="text"
            className="input-shell__field"
            placeholder="Search memories..."
            aria-label="Search memories"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              type="button"
              className="input-shell__clear"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <Chip variant="muted">
          <Sparkles size={12} strokeWidth={1.6} />
          <span>
            {memories.length} {memories.length === 1 ? 'memory' : 'memories'} ·{' '}
            {totalPhotoCount} {totalPhotoCount === 1 ? 'photo' : 'photos'}
          </span>
        </Chip>
      </div>

      <div className="memories-toolbar">
        <div className="memories-categories" aria-label="Memory category filters">
          <button
            type="button"
            className={`chip ${categoryFilter === 'all' ? 'chip--active' : ''}`}
            onClick={() => setCategoryFilter('all')}
          >
            All Frames
          </button>
          {MEMORY_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`chip ${categoryFilter === cat ? 'chip--active' : ''}`}
              onClick={() => setCategoryFilter(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="diary-state-shell" role="status">
          <Loader2 size={28} strokeWidth={1.6} className="spin-icon" />
          <p className="diary-state-shell__text">Opening your scrapbook…</p>
        </div>
      ) : loadError ? (
        <div className="diary-state-shell diary-state-shell--error" role="alert">
          <AlertCircle size={28} strokeWidth={1.6} />
          <h2 className="font-serif" style={{ fontSize: '1.5rem' }}>
            Could not load memories
          </h2>
          <p className="diary-state-shell__text">{loadError}</p>
          <Button variant="primary" size="sm" onClick={() => void loadMemories()}>
            <RefreshCw size={14} strokeWidth={1.6} />
            <span>Try Again</span>
          </Button>
        </div>
      ) : memories.length === 0 ? (
        <div className="diary-empty-shell">
          <EmptyState
            illustration={
              <div className="scrapbook-empty-icon">
                <ImagePlus size={36} strokeWidth={1.35} />
              </div>
            }
            title="Your scrapbook is ready for its first memory"
            description="Upload one or more photos with a title, date, category, and note. Everything is saved privately in IndexedDB."
            action={
              <Button variant="primary" onClick={handleOpenNew}>
                <Upload size={15} strokeWidth={1.65} />
                <span>Add First Memory</span>
              </Button>
            }
          />
        </div>
      ) : filteredMemories.length === 0 ? (
        <div className="diary-empty-shell">
          <EmptyState
            compact
            title="No matching memories"
            description="Try a different search word or switch back to all categories."
            action={
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setSearchQuery('');
                  setCategoryFilter('all');
                }}
              >
                <X size={14} strokeWidth={1.6} />
                <span>Clear Filters</span>
              </Button>
            }
          />
        </div>
      ) : (
        <div className="scrapbook-grid">
          {/* Quick add card */}
          <button
            type="button"
            className="scrapbook-item scrapbook-upload-card"
            onClick={handleOpenNew}
          >
            <div className="scrapbook-upload-card__icon">
              <Upload size={22} strokeWidth={1.55} />
            </div>
            <h3
              className="font-serif"
              style={{ fontSize: '1.38rem', color: 'var(--color-text)' }}
            >
              Add a new memory
            </h3>
            <p
              style={{
                fontSize: 'var(--text-xs)',
                color: 'var(--color-ink-soft)',
                maxWidth: 210,
                lineHeight: 1.55,
              }}
            >
              Save photos, dates, and keepsake notes to this gallery.
            </p>
          </button>

          {/* Real saved memories */}
          {filteredMemories.map((memory, index) => {
            const firstPhoto = memory.photos[0];
            const proportion =
              SCRAPBOOK_PROPORTIONS[index % SCRAPBOOK_PROPORTIONS.length];
            const tiltClass =
              index % 3 === 0
                ? 'scrapbook-item--tilt-left'
                : index % 3 === 1
                ? 'scrapbook-item--tilt-right'
                : '';

            return (
              <article
                key={memory.id}
                className={`scrapbook-item ${tiltClass}`}
              >
                {index % 2 === 0 && (
                  <span
                    className={`washi-tape ${
                      index % 4 === 2 ? 'washi-tape--blush' : ''
                    }`}
                    aria-hidden="true"
                  />
                )}

                <button
                  type="button"
                  className="scrapbook-card-trigger"
                  onClick={() => setSelectedMemory(memory)}
                  aria-label={`Open memory ${memory.title || 'Untitled memory'}`}
                >
                  {firstPhoto ? (
                    <div
                      className={`scrapbook-photo-frame scrapbook-frame--${proportion}`}
                    >
                      <img src={firstPhoto.dataUrl} alt={firstPhoto.name} />
                      {memory.photos.length > 1 && (
                        <span className="diary-entry-card__photo-count">
                          +{memory.photos.length - 1}
                        </span>
                      )}
                    </div>
                  ) : (
                    <div
                      className={`scrapbook-frame scrapbook-frame--${proportion}`}
                    >
                      <ImagePlus size={22} strokeWidth={1.35} />
                      <span className="scrapbook-frame__label">No photo yet</span>
                    </div>
                  )}

                  <div className="scrapbook-card-info">
                    <span className="diary-entry-card__date">
                      {formatDisplayDate(memory.date)}
                    </span>
                    <h2 className="scrapbook-card-title">
                      {memory.title || 'Untitled memory'}
                    </h2>
                    {memory.description && (
                      <p className="scrapbook-card-desc">{memory.description}</p>
                    )}
                  </div>
                </button>

                <div className="scrapbook-meta scrapbook-meta--actions">
                  <span className="scrapbook-meta__tag">{memory.category}</span>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      className="diary-icon-action"
                      onClick={() => handleOpenEdit(memory)}
                      title="Edit memory"
                      aria-label={`Edit ${memory.title || 'Untitled memory'}`}
                    >
                      <PenLine size={14} strokeWidth={1.6} />
                    </button>
                    <button
                      type="button"
                      className="diary-icon-action diary-icon-action--danger"
                      onClick={() => setMemoryToDelete(memory)}
                      title="Delete memory"
                      aria-label={`Delete ${memory.title || 'Untitled memory'}`}
                    >
                      <Trash2 size={14} strokeWidth={1.6} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <MemoryFormModal
        isOpen={isFormOpen}
        editingMemory={editingMemory}
        isSaving={isSaving}
        onCancel={() => {
          setIsFormOpen(false);
          setEditingMemory(null);
        }}
        onSave={handleSaveMemory}
      />

      <ConfirmDeleteModal
        isOpen={Boolean(memoryToDelete)}
        entryTitle={memoryToDelete?.title ?? ''}
        title="Delete this memory?"
        description={
          <>
            You are about to permanently remove{' '}
            <strong>“{memoryToDelete?.title || 'Untitled memory'}”</strong> and
            all its photographs from IndexedDB (and unlink it from any
            collections).
          </>
        }
        confirmLabel="Delete Memory"
        cancelLabel="Keep Memory"
        isDeleting={isDeleting}
        onCancel={() => setMemoryToDelete(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
};
