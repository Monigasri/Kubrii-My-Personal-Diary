import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  ChevronLeft,
  ChevronRight,
  FolderOpen,
  Image as ImageIcon,
  PenLine,
  Trash2,
  X,
} from 'lucide-react';
import type { MemoryItem } from '../../types/memory';
import { formatDisplayDate, formatFileSize } from '../../services/diaryService';
import { Button } from '../ui/Button';
import { Chip } from '../ui/Chip';

interface MemoryDetailViewProps {
  memory: MemoryItem;
  onBack: () => void;
  onEdit: (memory: MemoryItem) => void;
  onDelete: (memory: MemoryItem) => void;
}

export const MemoryDetailView: React.FC<MemoryDetailViewProps> = ({
  memory,
  onBack,
  onEdit,
  onDelete,
}) => {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight' && memory.photos.length > 1) {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % memory.photos.length
        );
      } else if (e.key === 'ArrowLeft' && memory.photos.length > 1) {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + memory.photos.length) % memory.photos.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, memory.photos.length]);

  const activePhoto =
    lightboxIndex !== null ? memory.photos[lightboxIndex] ?? null : null;

  return (
    <div className="page-enter">
      <div className="editor-topbar">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft size={15} strokeWidth={1.65} />
          <span>Back to Memories</span>
        </Button>

        <div className="reader-actions">
          <Button variant="secondary" size="sm" onClick={() => onEdit(memory)}>
            <PenLine size={14} strokeWidth={1.6} />
            <span>Edit Memory</span>
          </Button>
          <Button
            variant="blush"
            size="sm"
            className="btn--danger-soft"
            onClick={() => onDelete(memory)}
          >
            <Trash2 size={14} strokeWidth={1.6} />
            <span>Delete</span>
          </Button>
        </div>
      </div>

      <article className="reader-sheet">
        <header className="reader-sheet__header">
          <div className="reader-meta-row">
            <Chip variant="active">{memory.category}</Chip>
            <span className="editor-meta-pill">
              <Calendar size={13} strokeWidth={1.55} />
              <span>{formatDisplayDate(memory.date)}</span>
            </span>
            <span className="editor-meta-pill">
              <ImageIcon size={13} strokeWidth={1.55} />
              <span>
                {memory.photos.length}{' '}
                {memory.photos.length === 1 ? 'photo' : 'photos'}
              </span>
            </span>
          </div>

          <h1 className="reader-sheet__title">
            {memory.title || 'Untitled memory'}
          </h1>

          {memory.description ? (
            <p className="memory-detail__desc">{memory.description}</p>
          ) : (
            <p className="memory-detail__desc memory-detail__desc--empty">
              No description added for this memory yet.
            </p>
          )}
        </header>

        <div className="reader-sheet__body">
          {memory.photos.length === 0 ? (
            <div className="memory-detail__no-photos">
              <FolderOpen size={28} strokeWidth={1.4} />
              <p>No photographs attached to this memory yet.</p>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => onEdit(memory)}
              >
                Add Photographs
              </Button>
            </div>
          ) : (
            <div className="memory-detail__gallery">
              {memory.photos.map((photo, index) => (
                <button
                  key={photo.id}
                  type="button"
                  className={`memory-polaroid ${
                    index % 2 === 0 ? 'memory-polaroid--left' : 'memory-polaroid--right'
                  }`}
                  onClick={() => setLightboxIndex(index)}
                  aria-label={`View ${photo.name} full size`}
                >
                  <span
                    className={`washi-tape ${
                      index % 2 === 1 ? 'washi-tape--blush' : ''
                    }`}
                    aria-hidden="true"
                  />
                  <div className="memory-polaroid__img-wrap">
                    <img src={photo.dataUrl} alt={photo.name} />
                  </div>
                  <div className="memory-polaroid__caption">
                    <span className="memory-polaroid__name">{photo.name}</span>
                    <span className="memory-polaroid__size">
                      {formatFileSize(photo.size)}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </article>

      {activePhoto && lightboxIndex !== null && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`Viewing ${activePhoto.name}`}
          onClick={() => setLightboxIndex(null)}
        >
          <div className="lightbox-card" onClick={(e) => e.stopPropagation()}>
            <div className="lightbox-card__top">
              <span className="lightbox-card__name">
                {activePhoto.name} · {lightboxIndex + 1} / {memory.photos.length}
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                {memory.photos.length > 1 && (
                  <>
                    <button
                      type="button"
                      className="modal-card__close"
                      onClick={() =>
                        setLightboxIndex(
                          (lightboxIndex - 1 + memory.photos.length) %
                            memory.photos.length
                        )
                      }
                      aria-label="Previous photo"
                    >
                      <ChevronLeft size={18} strokeWidth={1.7} />
                    </button>
                    <button
                      type="button"
                      className="modal-card__close"
                      onClick={() =>
                        setLightboxIndex(
                          (lightboxIndex + 1) % memory.photos.length
                        )
                      }
                      aria-label="Next photo"
                    >
                      <ChevronRight size={18} strokeWidth={1.7} />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  className="modal-card__close"
                  onClick={() => setLightboxIndex(null)}
                  aria-label="Close photo preview"
                >
                  <X size={18} strokeWidth={1.65} />
                </button>
              </div>
            </div>
            <img
              src={activePhoto.dataUrl}
              alt={activePhoto.name}
              className="lightbox-card__img"
            />
          </div>
        </div>
      )}
    </div>
  );
};
