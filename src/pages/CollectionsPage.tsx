import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  FolderPlus,
  Loader2,
  PenLine,
  Plus,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react';
import type {
  CollectionInput,
  CollectionItemType,
  CollectionRecord,
} from '../types/collection';
import type { DiaryEntry } from '../types/diary';
import type { MemoryItem } from '../types/memory';
import {
  collectionService,
  getResolvedCollectionCounts,
  resolveCollectionContents,
} from '../services/collectionService';
import { diaryService } from '../services/diaryService';
import { memoryService } from '../services/memoryService';
import { PageHeader } from '../components/ui/PageHeader';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { CollectionMotif } from '../components/illustrations/BotanicalArt';
import { ConfirmDeleteModal } from '../components/diary/ConfirmDeleteModal';
import { CollectionFormModal } from '../components/collections/CollectionFormModal';
import { CollectionDetailView } from '../components/collections/CollectionDetailView';
import { AddCollectionItemsModal } from '../components/collections/AddCollectionItemsModal';

export const CollectionsPage: React.FC = () => {
  const [collections, setCollections] = useState<CollectionRecord[]>([]);
  const [diaryEntries, setDiaryEntries] = useState<DiaryEntry[]>([]);
  const [memories, setMemories] = useState<MemoryItem[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const [selectedCollectionId, setSelectedCollectionId] = useState<
    string | null
  >(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCollection, setEditingCollection] =
    useState<CollectionRecord | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [isAddItemsOpen, setIsAddItemsOpen] = useState(false);
  const [collectionToDelete, setCollectionToDelete] =
    useState<CollectionRecord | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 3200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const loadAllData = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const [cols, entries, mems] = await Promise.all([
        collectionService.listCollections(),
        diaryService.listEntries(),
        memoryService.listMemories(),
      ]);
      setCollections(cols);
      setDiaryEntries(entries);
      setMemories(mems);
      setSelectedCollectionId((prev) =>
        prev && cols.some((c) => c.id === prev) ? prev : null
      );
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? err.message
          : 'Unable to load collections from IndexedDB.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAllData();
  }, [loadAllData]);

  const diaryIdSet = useMemo(
    () => new Set(diaryEntries.map((d) => d.id)),
    [diaryEntries]
  );
  const memoryIdSet = useMemo(
    () => new Set(memories.map((m) => m.id)),
    [memories]
  );

  const selectedCollection = useMemo(
    () => collections.find((c) => c.id === selectedCollectionId) ?? null,
    [collections, selectedCollectionId]
  );

  const selectedContents = useMemo(() => {
    if (!selectedCollection) {
      return { diaryItems: [], memoryItems: [] };
    }
    return resolveCollectionContents(
      selectedCollection,
      diaryEntries,
      memories
    );
  }, [selectedCollection, diaryEntries, memories]);

  const handleOpenNew = () => {
    setEditingCollection(null);
    setActionError(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (collection: CollectionRecord) => {
    setEditingCollection(collection);
    setActionError(null);
    setIsFormOpen(true);
  };

  const handleSaveCollection = async (input: CollectionInput) => {
    setIsSaving(true);
    setActionError(null);
    try {
      const saved = await collectionService.saveCollection(input);
      const refreshed = await collectionService.listCollections();
      setCollections(refreshed);
      if (selectedCollectionId === saved.id) {
        setSelectedCollectionId(saved.id);
      }
      setIsFormOpen(false);
      setEditingCollection(null);
      setNotice(
        input.id
          ? 'Collection updated in local storage.'
          : 'Collection created and saved in IndexedDB.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!collectionToDelete) return;
    setIsDeleting(true);
    setActionError(null);
    try {
      await collectionService.deleteCollection(collectionToDelete.id);
      const refreshed = await collectionService.listCollections();
      setCollections(refreshed);
      if (selectedCollectionId === collectionToDelete.id) {
        setSelectedCollectionId(null);
      }
      setCollectionToDelete(null);
      setNotice('Collection deleted. Linked diary entries and memories were kept.');
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Unable to delete collection from IndexedDB.'
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const handleToggleCollectionItem = async (
    type: CollectionItemType,
    itemId: string,
    isCurrentlyIncluded: boolean
  ) => {
    if (!selectedCollection) return;
    setActionError(null);
    try {
      if (isCurrentlyIncluded) {
        await collectionService.removeItem(selectedCollection.id, type, itemId);
      } else {
        await collectionService.addItem(selectedCollection.id, type, itemId);
      }
      const refreshed = await collectionService.listCollections();
      setCollections(refreshed);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Unable to update collection contents.'
      );
    }
  };

  const handleRemoveItem = async (type: CollectionItemType, itemId: string) => {
    if (!selectedCollection) return;
    await handleToggleCollectionItem(type, itemId, true);
    setNotice('Item removed from collection.');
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

  if (selectedCollection) {
    return (
      <>
        {renderBanners()}
        <CollectionDetailView
          collection={selectedCollection}
          diaryItems={selectedContents.diaryItems}
          memoryItems={selectedContents.memoryItems}
          onBack={() => setSelectedCollectionId(null)}
          onEdit={handleOpenEdit}
          onDelete={(col) => setCollectionToDelete(col)}
          onOpenAddItems={() => setIsAddItemsOpen(true)}
          onRemoveItem={handleRemoveItem}
        />

        <AddCollectionItemsModal
          isOpen={isAddItemsOpen}
          collection={selectedCollection}
          diaryEntries={diaryEntries}
          memories={memories}
          onClose={() => setIsAddItemsOpen(false)}
          onToggleItem={handleToggleCollectionItem}
        />

        <CollectionFormModal
          isOpen={isFormOpen}
          editingCollection={editingCollection}
          isSaving={isSaving}
          onCancel={() => {
            setIsFormOpen(false);
            setEditingCollection(null);
          }}
          onSave={handleSaveCollection}
        />

        <ConfirmDeleteModal
          isOpen={Boolean(collectionToDelete)}
          entryTitle={collectionToDelete?.title ?? ''}
          title="Delete this collection?"
          description={
            <>
              You are about to remove the collection{' '}
              <strong>“{collectionToDelete?.title}”</strong>. Your original
              diary entries and memories will remain safely stored.
            </>
          }
          confirmLabel="Delete Collection"
          cancelLabel="Keep Collection"
          isDeleting={isDeleting}
          onCancel={() => setCollectionToDelete(null)}
          onConfirm={() => void handleConfirmDelete()}
        />
      </>
    );
  }

  return (
    <div className="page-enter">
      <PageHeader
        eyebrow="Curated Chapters"
        title="Collections"
        subtitle="Organize your diary entries and scrapbook memories into custom themed folders saved in IndexedDB."
        actions={
          <Button variant="primary" size="lg" onClick={handleOpenNew}>
            <Plus size={16} strokeWidth={1.7} />
            <span>New Collection</span>
          </Button>
        }
      />

      {renderBanners()}

      {isLoading ? (
        <div className="diary-state-shell" role="status">
          <Loader2 size={28} strokeWidth={1.6} className="spin-icon" />
          <p className="diary-state-shell__text">Loading your collections…</p>
        </div>
      ) : loadError ? (
        <div className="diary-state-shell diary-state-shell--error" role="alert">
          <AlertCircle size={28} strokeWidth={1.6} />
          <h2 className="font-serif" style={{ fontSize: '1.5rem' }}>
            Could not load collections
          </h2>
          <p className="diary-state-shell__text">{loadError}</p>
          <Button variant="primary" size="sm" onClick={() => void loadAllData()}>
            <RefreshCw size={14} strokeWidth={1.6} />
            <span>Try Again</span>
          </Button>
        </div>
      ) : collections.length === 0 ? (
        <div className="diary-empty-shell">
          <EmptyState
            illustration={
              <div className="scrapbook-empty-icon">
                <FolderPlus size={36} strokeWidth={1.35} />
              </div>
            }
            title="No collections created yet"
            description="Create custom chapters with a decorative cover or your own image, then gather diary entries and memories inside."
            action={
              <Button variant="primary" onClick={handleOpenNew}>
                <FolderPlus size={15} strokeWidth={1.65} />
                <span>Create First Collection</span>
              </Button>
            }
          />
        </div>
      ) : (
        <div className="collections-grid">
          {collections.map((col) => {
            const counts = getResolvedCollectionCounts(
              col,
              diaryIdSet,
              memoryIdSet
            );
            const coverToneClass =
              col.coverTheme === 'blush'
                ? 'collection-card__cover--blush'
                : col.coverTheme === 'ivory'
                ? 'collection-card__cover--ivory'
                : '';

            return (
              <article key={col.id} className="collection-card">
                <button
                  type="button"
                  className="collection-card__open"
                  onClick={() => setSelectedCollectionId(col.id)}
                  aria-label={`Open collection ${col.title}`}
                >
                  <div
                    className={`collection-card__cover ${
                      col.coverType === 'decorative' ? coverToneClass : 'collection-card__cover--photo'
                    }`}
                  >
                    <span className="collection-card__badge">
                      {counts.totalCount}{' '}
                      {counts.totalCount === 1 ? 'item' : 'items'}
                    </span>
                    {col.coverType === 'image' && col.coverImage ? (
                      <img
                        src={col.coverImage.dataUrl}
                        alt={col.title}
                        className="collection-card__cover-img"
                      />
                    ) : (
                      <CollectionMotif variant={col.coverTheme} />
                    )}
                  </div>

                  <div className="collection-card__body">
                    <h2 className="collection-card__title">{col.title}</h2>
                    <p className="collection-card__desc">
                      {col.description || 'No description added yet.'}
                    </p>
                  </div>
                </button>

                <div className="collection-card__footer collection-card__footer--padded">
                  <span className="collection-card__breakdown">
                    {counts.totalCount === 0 ? (
                      'Empty'
                    ) : (
                      <>
                        {counts.diaryCount} diary · {counts.memoryCount}{' '}
                        {counts.memoryCount === 1 ? 'memory' : 'memories'}
                      </>
                    )}
                  </span>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <button
                      type="button"
                      className="diary-icon-action"
                      onClick={() => handleOpenEdit(col)}
                      title="Edit collection"
                      aria-label={`Edit ${col.title}`}
                    >
                      <PenLine size={13} strokeWidth={1.6} />
                    </button>
                    <button
                      type="button"
                      className="diary-icon-action diary-icon-action--danger"
                      onClick={() => setCollectionToDelete(col)}
                      title="Delete collection"
                      aria-label={`Delete ${col.title}`}
                    >
                      <Trash2 size={13} strokeWidth={1.6} />
                    </button>
                    <button
                      type="button"
                      className="diary-icon-action"
                      onClick={() => setSelectedCollectionId(col.id)}
                      title="Open collection"
                      aria-label={`View contents of ${col.title}`}
                    >
                      <ArrowUpRight size={14} strokeWidth={1.7} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}

          {/* Create a new collection card */}
          <button
            type="button"
            className="collection-card collection-card--new"
            onClick={handleOpenNew}
          >
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: '50%',
                backgroundColor: 'var(--color-primary)',
                border: '1px solid var(--color-deep-purple)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--color-on-primary)',
                boxShadow: 'var(--shadow-primary)',
              }}
            >
              <FolderPlus size={22} strokeWidth={1.55} />
            </div>
            <h2 className="collection-card__title">Create a Collection</h2>
            <p
              className="collection-card__desc"
              style={{ maxWidth: 210, flex: 'none' }}
            >
              Start a new chapter for diary entries and memories.
            </p>
          </button>
        </div>
      )}

      <CollectionFormModal
        isOpen={isFormOpen}
        editingCollection={editingCollection}
        isSaving={isSaving}
        onCancel={() => {
          setIsFormOpen(false);
          setEditingCollection(null);
        }}
        onSave={handleSaveCollection}
      />

      <ConfirmDeleteModal
        isOpen={Boolean(collectionToDelete)}
        entryTitle={collectionToDelete?.title ?? ''}
        title="Delete this collection?"
        description={
          <>
            You are about to remove the collection{' '}
            <strong>“{collectionToDelete?.title}”</strong>. Your original diary
            entries and memories will remain safely stored.
          </>
        }
        confirmLabel="Delete Collection"
        cancelLabel="Keep Collection"
        isDeleting={isDeleting}
        onCancel={() => setCollectionToDelete(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
};
