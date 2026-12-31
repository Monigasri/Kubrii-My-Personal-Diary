import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, Check, Images, Plus, Search, X } from 'lucide-react';
import type {
  CollectionItemType,
  CollectionRecord,
} from '../../types/collection';
import type { DiaryEntry } from '../../types/diary';
import type { MemoryItem } from '../../types/memory';
import { formatDisplayDate } from '../../services/diaryService';
import { Button } from '../ui/Button';

interface AddCollectionItemsModalProps {
  isOpen: boolean;
  collection: CollectionRecord;
  diaryEntries: DiaryEntry[];
  memories: MemoryItem[];
  onClose: () => void;
  onToggleItem: (
    type: CollectionItemType,
    itemId: string,
    isCurrentlyIncluded: boolean
  ) => Promise<void>;
}

export const AddCollectionItemsModal: React.FC<AddCollectionItemsModalProps> = ({
  isOpen,
  collection,
  diaryEntries,
  memories,
  onClose,
  onToggleItem,
}) => {
  const [tab, setTab] = useState<CollectionItemType>('diary');
  const [query, setQuery] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setQuery('');
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const includedDiaryIds = useMemo(
    () =>
      new Set(
        collection.items.filter((i) => i.type === 'diary').map((i) => i.id)
      ),
    [collection.items]
  );

  const includedMemoryIds = useMemo(
    () =>
      new Set(
        collection.items.filter((i) => i.type === 'memory').map((i) => i.id)
      ),
    [collection.items]
  );

  const filteredDiary = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return diaryEntries;
    return diaryEntries.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        e.contentText.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q)
    );
  }, [diaryEntries, query]);

  const filteredMemories = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return memories;
    return memories.filter(
      (m) =>
        m.title.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q)
    );
  }, [memories, query]);

  if (!isOpen) return null;

  const handleToggle = async (
    type: CollectionItemType,
    itemId: string,
    isIncluded: boolean
  ) => {
    setBusyId(`${type}:${itemId}`);
    try {
      await onToggleItem(type, itemId, isIncluded);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-items-title"
      onClick={onClose}
    >
      <div
        className="modal-card modal-card--wide"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-card__head">
          <div>
            <p className="modal-eyebrow">{collection.title}</p>
            <h2
              id="add-items-title"
              className="modal-card__title"
              style={{ marginBottom: 0 }}
            >
              Add or Remove Items
            </h2>
          </div>
          <button
            type="button"
            className="modal-card__close"
            onClick={onClose}
            aria-label="Close item picker"
          >
            <X size={18} strokeWidth={1.65} />
          </button>
        </div>

        <div className="picker-controls">
          <div className="segmented">
            <button
              type="button"
              className={`segmented__item ${
                tab === 'diary' ? 'segmented__item--active' : ''
              }`}
              onClick={() => setTab('diary')}
            >
              <BookOpen size={13} strokeWidth={1.6} />
              <span>Diary ({diaryEntries.length})</span>
            </button>
            <button
              type="button"
              className={`segmented__item ${
                tab === 'memory' ? 'segmented__item--active' : ''
              }`}
              onClick={() => setTab('memory')}
            >
              <Images size={13} strokeWidth={1.6} />
              <span>Memories ({memories.length})</span>
            </button>
          </div>

          <div className="input-shell" style={{ flex: 1, minWidth: 200 }}>
            <Search size={15} strokeWidth={1.6} />
            <input
              type="text"
              className="input-shell__field"
              placeholder={`Search ${tab === 'diary' ? 'diary entries' : 'memories'}...`}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="picker-list">
          {tab === 'diary' ? (
            filteredDiary.length === 0 ? (
              <div className="picker-empty">
                <BookOpen size={24} strokeWidth={1.45} />
                <p>
                  {diaryEntries.length === 0
                    ? 'No diary entries saved yet. Write a diary entry first to add it here.'
                    : 'No diary entries match your search.'}
                </p>
              </div>
            ) : (
              filteredDiary.map((entry) => {
                const isIncluded = includedDiaryIds.has(entry.id);
                const isBusy = busyId === `diary:${entry.id}`;
                return (
                  <div
                    key={entry.id}
                    className={`picker-row ${
                      isIncluded ? 'picker-row--selected' : ''
                    }`}
                  >
                    <div className="picker-row__info">
                      <span className="picker-row__title">
                        {entry.title || 'Untitled entry'}
                      </span>
                      <span className="picker-row__meta">
                        {formatDisplayDate(entry.date)} · {entry.category} ·{' '}
                        {entry.status === 'saved' ? 'Saved' : 'Draft'}
                      </span>
                    </div>
                    <Button
                      variant={isIncluded ? 'primary' : 'secondary'}
                      size="sm"
                      disabled={isBusy}
                      onClick={() =>
                        void handleToggle('diary', entry.id, isIncluded)
                      }
                    >
                      {isIncluded ? (
                        <>
                          <Check size={14} strokeWidth={2} />
                          <span>Added</span>
                        </>
                      ) : (
                        <>
                          <Plus size={14} strokeWidth={1.8} />
                          <span>Add</span>
                        </>
                      )}
                    </Button>
                  </div>
                );
              })
            )
          ) : filteredMemories.length === 0 ? (
            <div className="picker-empty">
              <Images size={24} strokeWidth={1.45} />
              <p>
                {memories.length === 0
                  ? 'No memories saved yet. Add a memory first to collect it here.'
                  : 'No memories match your search.'}
              </p>
            </div>
          ) : (
            filteredMemories.map((memory) => {
              const isIncluded = includedMemoryIds.has(memory.id);
              const isBusy = busyId === `memory:${memory.id}`;
              const thumb = memory.photos[0];
              return (
                <div
                  key={memory.id}
                  className={`picker-row ${
                    isIncluded ? 'picker-row--selected' : ''
                  }`}
                >
                  {thumb && (
                    <img
                      src={thumb.dataUrl}
                      alt={thumb.name}
                      className="picker-row__thumb"
                    />
                  )}
                  <div className="picker-row__info">
                    <span className="picker-row__title">
                      {memory.title || 'Untitled memory'}
                    </span>
                    <span className="picker-row__meta">
                      {formatDisplayDate(memory.date)} · {memory.category} ·{' '}
                      {memory.photos.length}{' '}
                      {memory.photos.length === 1 ? 'photo' : 'photos'}
                    </span>
                  </div>
                  <Button
                    variant={isIncluded ? 'primary' : 'secondary'}
                    size="sm"
                    disabled={isBusy}
                    onClick={() =>
                      void handleToggle('memory', memory.id, isIncluded)
                    }
                  >
                    {isIncluded ? (
                      <>
                        <Check size={14} strokeWidth={2} />
                        <span>Added</span>
                      </>
                    ) : (
                      <>
                        <Plus size={14} strokeWidth={1.8} />
                        <span>Add</span>
                      </>
                    )}
                  </Button>
                </div>
              );
            })
          )}
        </div>

        <div className="modal-card__actions">
          <Button variant="primary" onClick={onClose}>
            Done
          </Button>
        </div>
      </div>
    </div>
  );
};
