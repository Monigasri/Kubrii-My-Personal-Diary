import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, Calendar, FolderOpen, ImagePlus, Upload, X } from 'lucide-react';
import {
  MEMORY_CATEGORIES,
  type MemoryInput,
  type MemoryItem,
  type MemoryPhoto,
} from '../../types/memory';
import { formatFileSize } from '../../services/diaryService';
import { getTodayDate, readImageFile } from '../../utils/media';
import { Button } from '../ui/Button';

interface MemoryFormModalProps {
  isOpen: boolean;
  editingMemory?: MemoryItem | null;
  isSaving?: boolean;
  onCancel: () => void;
  onSave: (input: MemoryInput) => Promise<void>;
}

export const MemoryFormModal: React.FC<MemoryFormModalProps> = ({
  isOpen,
  editingMemory,
  isSaving = false,
  onCancel,
  onSave,
}) => {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(getTodayDate());
  const [category, setCategory] = useState<string>(MEMORY_CATEGORIES[0]);
  const [description, setDescription] = useState('');
  const [photos, setPhotos] = useState<MemoryPhoto[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (editingMemory) {
      setTitle(editingMemory.title);
      setDate(editingMemory.date);
      setCategory(editingMemory.category);
      setDescription(editingMemory.description);
      setPhotos(editingMemory.photos);
    } else {
      setTitle('');
      setDate(getTodayDate());
      setCategory(MEMORY_CATEGORIES[0]);
      setDescription('');
      setPhotos([]);
    }
    setError(null);
    setIsDragging(false);
  }, [isOpen, editingMemory]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSaving) onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, isSaving, onCancel]);

  if (!isOpen) return null;

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError(null);
    const added: MemoryPhoto[] = [];
    const errors: string[] = [];

    for (const file of Array.from(files)) {
      try {
        const imageData = await readImageFile(file);
        added.push(imageData);
      } catch (err) {
        errors.push(
          err instanceof Error ? err.message : `Could not read "${file.name}".`
        );
      }
    }

    if (added.length > 0) {
      setPhotos((prev) => [...prev, ...added]);
    }
    if (errors.length > 0) {
      setError(errors.join(' '));
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRemovePhoto = (photoId: string) => {
    setPhotos((prev) => prev.filter((p) => p.id !== photoId));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim() && photos.length === 0 && !description.trim()) {
      setError('Please add a title, description, or at least one photograph.');
      return;
    }

    try {
      await onSave({
        id: editingMemory?.id,
        createdAt: editingMemory?.createdAt,
        title: title.trim(),
        date: date || getTodayDate(),
        category,
        description: description.trim(),
        photos,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to save memory to IndexedDB.'
      );
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="memory-form-title"
      onClick={() => {
        if (!isSaving) onCancel();
      }}
    >
      <div
        className="modal-card modal-card--wide"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-card__head">
          <div>
            <p className="modal-eyebrow">Scrapbook Keepsake</p>
            <h2 id="memory-form-title" className="modal-card__title" style={{ marginBottom: 0 }}>
              {editingMemory ? 'Edit Memory' : 'Add a Memory'}
            </h2>
          </div>
          <button
            type="button"
            className="modal-card__close"
            onClick={onCancel}
            disabled={isSaving}
            aria-label="Close memory form"
          >
            <X size={18} strokeWidth={1.65} />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="studio-form">
          {error && (
            <div className="diary-banner diary-banner--error" role="alert" style={{ marginBottom: 0 }}>
              <AlertCircle size={16} strokeWidth={1.7} />
              <span>{error}</span>
            </div>
          )}

          <div className="studio-field">
            <label htmlFor="memory-title" className="studio-field__label">
              Title
            </label>
            <input
              id="memory-title"
              type="text"
              className="studio-input"
              placeholder="Give this memory a title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="studio-field-row">
            <div className="studio-field">
              <label htmlFor="memory-date" className="studio-field__label">
                <Calendar size={13} strokeWidth={1.6} />
                <span>Date</span>
              </label>
              <input
                id="memory-date"
                type="date"
                className="studio-input"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>

            <div className="studio-field">
              <label htmlFor="memory-category" className="studio-field__label">
                <FolderOpen size={13} strokeWidth={1.6} />
                <span>Category</span>
              </label>
              <select
                id="memory-category"
                className="studio-input"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {MEMORY_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="studio-field">
            <label htmlFor="memory-desc" className="studio-field__label">
              Description
            </label>
            <textarea
              id="memory-desc"
              rows={3}
              className="studio-input studio-textarea"
              placeholder="Add a note about this moment..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="studio-field">
            <span className="studio-field__label">
              <ImagePlus size={13} strokeWidth={1.6} />
              <span>Photographs ({photos.length})</span>
            </span>

            <div
              className={`upload-dropzone ${isDragging ? 'upload-dropzone--active' : ''}`}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                void handleFiles(e.dataTransfer.files);
              }}
            >
              <div className="upload-dropzone__icon">
                <Upload size={19} strokeWidth={1.6} />
              </div>
              <div className="upload-dropzone__body">
                <p className="upload-dropzone__title">
                  Drop photos here or browse files
                </p>
                <p className="upload-dropzone__sub">
                  Upload one or multiple images · Stored locally in IndexedDB (max 8 MB each)
                </p>
              </div>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
              >
                <ImagePlus size={14} strokeWidth={1.6} />
                <span>Choose Photos</span>
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                className="sr-only"
                onChange={(e) => void handleFiles(e.target.files)}
              />
            </div>

            {photos.length > 0 && (
              <div className="upload-preview-grid">
                {photos.map((photo, index) => (
                  <div key={photo.id} className="upload-preview-card">
                    <div className="upload-preview-card__thumb">
                      <img src={photo.dataUrl} alt={photo.name} />
                      {index === 0 && (
                        <span className="upload-preview-card__cover-badge">
                          Cover
                        </span>
                      )}
                      <button
                        type="button"
                        className="editor-attachment-card__remove"
                        onClick={() => handleRemovePhoto(photo.id)}
                        aria-label={`Remove ${photo.name}`}
                      >
                        <X size={13} strokeWidth={2} />
                      </button>
                    </div>
                    <span className="upload-preview-card__name">{photo.name}</span>
                    <span className="upload-preview-card__size">
                      {formatFileSize(photo.size)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="modal-card__actions">
            <Button
              type="button"
              variant="ghost"
              onClick={onCancel}
              disabled={isSaving}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={isSaving}>
              {isSaving
                ? 'Saving…'
                : editingMemory
                ? 'Save Changes'
                : 'Save Memory'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
