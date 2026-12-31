import React from 'react';
import {
  ArrowLeft,
  BookOpen,
  Image as ImageIcon,
  Images,
  PenLine,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import type {
  CollectionItemType,
  CollectionRecord,
} from '../../types/collection';
import type { DiaryEntry } from '../../types/diary';
import type { MemoryItem } from '../../types/memory';
import { formatDisplayDate } from '../../services/diaryService';
import { CollectionMotif } from '../illustrations/BotanicalArt';
import { Button } from '../ui/Button';
import { Chip } from '../ui/Chip';

interface CollectionDetailViewProps {
  collection: CollectionRecord;
  diaryItems: DiaryEntry[];
  memoryItems: MemoryItem[];
  onBack: () => void;
  onEdit: (collection: CollectionRecord) => void;
  onDelete: (collection: CollectionRecord) => void;
  onOpenAddItems: () => void;
  onRemoveItem: (type: CollectionItemType, itemId: string) => Promise<void>;
}

export const CollectionDetailView: React.FC<CollectionDetailViewProps> = ({
  collection,
  diaryItems,
  memoryItems,
  onBack,
  onEdit,
  onDelete,
  onOpenAddItems,
  onRemoveItem,
}) => {
  const totalCount = diaryItems.length + memoryItems.length;

  const coverBgClass =
    collection.coverTheme === 'blush'
      ? 'collection-hero__cover--blush'
      : collection.coverTheme === 'ivory'
      ? 'collection-hero__cover--orchid'
      : '';

  return (
    <div className="page-enter">
      <div className="editor-topbar">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft size={15} strokeWidth={1.65} />
          <span>Back to Collections</span>
        </Button>

        <div className="reader-actions" style={{ flexWrap: 'wrap' }}>
          <Button variant="primary" size="sm" onClick={onOpenAddItems}>
            <Plus size={14} strokeWidth={1.8} />
            <span>Add Items</span>
          </Button>
          <Button variant="secondary" size="sm" onClick={() => onEdit(collection)}>
            <PenLine size={14} strokeWidth={1.6} />
            <span>Edit</span>
          </Button>
          <Button
            variant="blush"
            size="sm"
            className="btn--danger-soft"
            onClick={() => onDelete(collection)}
          >
            <Trash2 size={14} strokeWidth={1.6} />
            <span>Delete</span>
          </Button>
        </div>
      </div>

      {/* Collection Hero Banner */}
      <section className="collection-hero">
        <div
          className={`collection-hero__cover ${
            collection.coverType === 'decorative' ? coverBgClass : ''
          }`}
        >
          {collection.coverType === 'image' && collection.coverImage ? (
            <img
              src={collection.coverImage.dataUrl}
              alt={collection.title}
              className="collection-hero__img"
            />
          ) : (
            <CollectionMotif variant={collection.coverTheme} />
          )}
        </div>

        <div className="collection-hero__body">
          <div className="reader-meta-row" style={{ marginBottom: 10 }}>
            <Chip variant="active">
              {totalCount} {totalCount === 1 ? 'item' : 'items'}
            </Chip>
            <Chip variant="muted">
              {diaryItems.length} diary · {memoryItems.length}{' '}
              {memoryItems.length === 1 ? 'memory' : 'memories'}
            </Chip>
          </div>
          <h1 className="reader-sheet__title">{collection.title}</h1>
          <p className="collection-hero__desc">
            {collection.description || 'No description added yet.'}
          </p>
        </div>
      </section>

      {totalCount === 0 ? (
        <div className="diary-empty-shell" style={{ textAlign: 'center' }}>
          <h2 className="empty-state__title">This collection is empty</h2>
          <p
            className="empty-state__description"
            style={{ marginLeft: 'auto', marginRight: 'auto' }}
          >
            Gather diary entries and scrapbook memories into this chapter at any
            time.
          </p>
          <Button variant="primary" onClick={onOpenAddItems}>
            <Plus size={15} strokeWidth={1.75} />
            <span>Add Diary or Memories</span>
          </Button>
        </div>
      ) : (
        <div className="collection-contents">
          {/* Linked Diary Entries */}
          {diaryItems.length > 0 && (
            <section className="collection-section">
              <div className="collection-section__head">
                <h2 className="collection-section__title">
                  <BookOpen size={18} strokeWidth={1.6} />
                  <span>Diary Entries ({diaryItems.length})</span>
                </h2>
              </div>

              <div className="collection-items-grid">
                {diaryItems.map((entry) => {
                  const excerpt =
                    entry.contentText.length > 130
                      ? `${entry.contentText.slice(0, 130).trim()}…`
                      : entry.contentText;
                  return (
                    <article key={entry.id} className="collection-linked-card">
                      <div className="collection-linked-card__top">
                        <span className="diary-entry-card__date">
                          {formatDisplayDate(entry.date)}
                        </span>
                        <button
                          type="button"
                          className="diary-icon-action"
                          onClick={() => void onRemoveItem('diary', entry.id)}
                          title="Remove from collection"
                          aria-label={`Remove ${entry.title || 'Untitled entry'} from collection`}
                        >
                          <X size={14} strokeWidth={1.7} />
                        </button>
                      </div>
                      <h3 className="diary-entry-card__title" style={{ fontSize: '1.35rem' }}>
                        {entry.title || 'Untitled entry'}
                      </h3>
                      <p className="diary-entry-card__excerpt">
                        {excerpt || 'No written content.'}
                      </p>
                      <div className="collection-linked-card__footer">
                        <span className="diary-entry-card__category">
                          {entry.category}
                        </span>
                        <Chip variant={entry.status === 'saved' ? 'muted' : 'blush'}>
                          {entry.status === 'saved' ? 'Saved' : 'Draft'}
                        </Chip>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {/* Linked Memories */}
          {memoryItems.length > 0 && (
            <section className="collection-section">
              <div className="collection-section__head">
                <h2 className="collection-section__title">
                  <Images size={18} strokeWidth={1.6} />
                  <span>Memories ({memoryItems.length})</span>
                </h2>
              </div>

              <div className="collection-items-grid">
                {memoryItems.map((memory) => {
                  const firstPhoto = memory.photos[0];
                  return (
                    <article key={memory.id} className="collection-linked-card">
                      {firstPhoto && (
                        <div className="collection-linked-card__thumb">
                          <img src={firstPhoto.dataUrl} alt={firstPhoto.name} />
                        </div>
                      )}
                      <div className="collection-linked-card__top">
                        <span className="diary-entry-card__date">
                          {formatDisplayDate(memory.date)}
                        </span>
                        <button
                          type="button"
                          className="diary-icon-action"
                          onClick={() => void onRemoveItem('memory', memory.id)}
                          title="Remove from collection"
                          aria-label={`Remove ${memory.title || 'Untitled memory'} from collection`}
                        >
                          <X size={14} strokeWidth={1.7} />
                        </button>
                      </div>
                      <h3 className="diary-entry-card__title" style={{ fontSize: '1.35rem' }}>
                        {memory.title || 'Untitled memory'}
                      </h3>
                      {memory.description && (
                        <p className="diary-entry-card__excerpt">
                          {memory.description}
                        </p>
                      )}
                      <div className="collection-linked-card__footer">
                        <span className="diary-entry-card__category">
                          {memory.category}
                        </span>
                        <span className="collection-linked-card__photos">
                          <ImageIcon size={12} strokeWidth={1.6} />
                          <span>{memory.photos.length}</span>
                        </span>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};
