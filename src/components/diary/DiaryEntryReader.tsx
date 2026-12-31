import React, { useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Clock,
  FolderOpen,
  Image as ImageIcon,
  PenLine,
  Trash2,
  X,
} from 'lucide-react';
import type { DiaryAttachment, DiaryEntry } from '../../types/diary';
import {
  formatDisplayDate,
  formatFileSize,
  formatTimestamp,
  getWordCount,
  sanitizeRichTextHtml,
} from '../../services/diaryService';
import { Button } from '../ui/Button';
import { Chip } from '../ui/Chip';
import { PaperFlourish } from '../ui/PaperFlourish';

interface DiaryEntryReaderProps {
  entry: DiaryEntry;
  onBack: () => void;
  onEdit: (entry: DiaryEntry) => void;
  onDelete: (entry: DiaryEntry) => void;
}

export const DiaryEntryReader: React.FC<DiaryEntryReaderProps> = ({
  entry,
  onBack,
  onEdit,
  onDelete,
}) => {
  const [lightboxImage, setLightboxImage] = useState<DiaryAttachment | null>(
    null
  );

  const wordCount = getWordCount(entry.contentText);
  const safeHtml = sanitizeRichTextHtml(entry.contentHtml);

  return (
    <div className="page-enter">
      <div className="editor-topbar">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft size={15} strokeWidth={1.65} />
          <span>Back to My Diary</span>
        </Button>

        <div className="reader-actions">
          <Button variant="secondary" size="sm" onClick={() => onEdit(entry)}>
            <PenLine size={14} strokeWidth={1.6} />
            <span>Edit Entry</span>
          </Button>
          <Button
            variant="blush"
            size="sm"
            className="btn--danger-soft"
            onClick={() => onDelete(entry)}
          >
            <Trash2 size={14} strokeWidth={1.6} />
            <span>Delete</span>
          </Button>
        </div>
      </div>

      <article className="reader-sheet">
        <header className="reader-sheet__header">
          <div className="reader-meta-row">
            <Chip variant={entry.status === 'saved' ? 'active' : 'blush'}>
              {entry.status === 'saved' ? 'Saved' : 'Draft'}
            </Chip>
            <span className="editor-meta-pill">
              <Calendar size={13} strokeWidth={1.55} />
              <span>{formatDisplayDate(entry.date)}</span>
            </span>
            <span className="editor-meta-pill">
              <FolderOpen size={13} strokeWidth={1.55} />
              <span>{entry.category}</span>
            </span>
          </div>

          <h1 className="reader-sheet__title">
            {entry.title || 'Untitled entry'}
          </h1>

          <div className="reader-sheet__submeta">
            <span>
              <Clock size={12} strokeWidth={1.6} />
              <span>Updated {formatTimestamp(entry.updatedAt)}</span>
            </span>
            <span>·</span>
            <span>
              {wordCount} {wordCount === 1 ? 'word' : 'words'}
            </span>
            {entry.attachments.length > 0 && (
              <>
                <span>·</span>
                <span>
                  <ImageIcon size={12} strokeWidth={1.6} />
                  <span>
                    {entry.attachments.length}{' '}
                    {entry.attachments.length === 1 ? 'image' : 'images'}
                  </span>
                </span>
              </>
            )}
          </div>
        </header>

        <div className="reader-sheet__body">
          {safeHtml ? (
            <div
              className="diary-prose"
              dangerouslySetInnerHTML={{ __html: safeHtml }}
            />
          ) : (
            <p className="diary-prose__empty">
              No written content in this entry yet.
            </p>
          )}

          {entry.attachments.length > 0 && (
            <>
              <PaperFlourish />
              <section
                className="reader-gallery"
                aria-label="Attached photographs"
              >
                <h2 className="reader-gallery__title">Attached Keepsakes</h2>
                <div className="reader-gallery__grid">
                  {entry.attachments.map((attachment) => (
                    <button
                      key={attachment.id}
                      type="button"
                      className="reader-photo-card"
                      onClick={() => setLightboxImage(attachment)}
                      aria-label={`View ${attachment.name} larger`}
                    >
                      <div className="reader-photo-card__frame">
                        <img src={attachment.dataUrl} alt={attachment.name} />
                      </div>
                      <div className="reader-photo-card__meta">
                        <span className="reader-photo-card__name">
                          {attachment.name}
                        </span>
                        <span className="reader-photo-card__size">
                          {formatFileSize(attachment.size)}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            </>
          )}
        </div>
      </article>

      {lightboxImage && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`Preview of ${lightboxImage.name}`}
          onClick={() => setLightboxImage(null)}
        >
          <div
            className="lightbox-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="lightbox-card__top">
              <span className="lightbox-card__name">{lightboxImage.name}</span>
              <button
                type="button"
                className="modal-card__close"
                onClick={() => setLightboxImage(null)}
                aria-label="Close image preview"
              >
                <X size={18} strokeWidth={1.65} />
              </button>
            </div>
            <img
              src={lightboxImage.dataUrl}
              alt={lightboxImage.name}
              className="lightbox-card__img"
            />
          </div>
        </div>
      )}
    </div>
  );
};
