import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, ImagePlus, Palette, Trash2, X } from 'lucide-react';
import type {
  CollectionCoverImage,
  CollectionCoverTheme,
  CollectionCoverType,
  CollectionInput,
  CollectionRecord,
} from '../../types/collection';
import { readImageFile } from '../../utils/media';
import { CollectionMotif } from '../illustrations/BotanicalArt';
import { Button } from '../ui/Button';

interface CollectionFormModalProps {
  isOpen: boolean;
  editingCollection?: CollectionRecord | null;
  isSaving?: boolean;
  onCancel: () => void;
  onSave: (input: CollectionInput) => Promise<void>;
}

const DECORATIVE_THEMES: Array<{
  id: CollectionCoverTheme;
  label: string;
  bgClass: string;
}> = [
  { id: 'lavender', label: 'Lavender', bgClass: '' },
  { id: 'blush', label: 'Blush', bgClass: 'collection-card__cover--blush' },
  { id: 'ivory', label: 'Orchid', bgClass: 'collection-card__cover--ivory' },
  { id: 'stars', label: 'Moonlight', bgClass: '' },
];

export const CollectionFormModal: React.FC<CollectionFormModalProps> = ({
  isOpen,
  editingCollection,
  isSaving = false,
  onCancel,
  onSave,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [coverType, setCoverType] = useState<CollectionCoverType>('decorative');
  const [coverTheme, setCoverTheme] = useState<CollectionCoverTheme>('lavender');
  const [coverImage, setCoverImage] = useState<CollectionCoverImage | undefined>(
    undefined
  );
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (editingCollection) {
      setTitle(editingCollection.title);
      setDescription(editingCollection.description);
      setCoverType(editingCollection.coverType);
      setCoverTheme(editingCollection.coverTheme);
      setCoverImage(editingCollection.coverImage);
    } else {
      setTitle('');
      setDescription('');
      setCoverType('decorative');
      setCoverTheme('lavender');
      setCoverImage(undefined);
    }
    setError(null);
  }, [isOpen, editingCollection]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSaving) onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, isSaving, onCancel]);

  if (!isOpen) return null;

  const handleCoverFile = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError(null);
    try {
      const data = await readImageFile(files[0]);
      setCoverImage({
        name: data.name,
        mimeType: data.mimeType,
        size: data.size,
        dataUrl: data.dataUrl,
      });
      setCoverType('image');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load cover image.'
      );
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError('Please enter a collection title.');
      return;
    }

    if (coverType === 'image' && !coverImage) {
      setError('Please choose a cover image or switch to a decorative cover.');
      return;
    }

    try {
      await onSave({
        id: editingCollection?.id,
        createdAt: editingCollection?.createdAt,
        title: title.trim(),
        description: description.trim(),
        coverType,
        coverTheme,
        coverImage: coverType === 'image' ? coverImage : undefined,
        items: editingCollection?.items ?? [],
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to save collection to IndexedDB.'
      );
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="collection-form-title"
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
            <p className="modal-eyebrow">Curated Chapter</p>
            <h2
              id="collection-form-title"
              className="modal-card__title"
              style={{ marginBottom: 0 }}
            >
              {editingCollection ? 'Edit Collection' : 'New Collection'}
            </h2>
          </div>
          <button
            type="button"
            className="modal-card__close"
            onClick={onCancel}
            disabled={isSaving}
            aria-label="Close collection form"
          >
            <X size={18} strokeWidth={1.65} />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="studio-form">
          {error && (
            <div
              className="diary-banner diary-banner--error"
              role="alert"
              style={{ marginBottom: 0 }}
            >
              <AlertCircle size={16} strokeWidth={1.7} />
              <span>{error}</span>
            </div>
          )}

          <div className="studio-field">
            <label htmlFor="collection-title" className="studio-field__label">
              Collection Title
            </label>
            <input
              id="collection-title"
              type="text"
              className="studio-input"
              placeholder="Name this collection..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="studio-field">
            <label htmlFor="collection-desc" className="studio-field__label">
              Description
            </label>
            <textarea
              id="collection-desc"
              rows={3}
              className="studio-input studio-textarea"
              placeholder="Describe what belongs inside this collection..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="studio-field">
            <span className="studio-field__label">Cover Style</span>
            <div className="segmented" style={{ alignSelf: 'flex-start' }}>
              <button
                type="button"
                className={`segmented__item ${
                  coverType === 'decorative' ? 'segmented__item--active' : ''
                }`}
                onClick={() => setCoverType('decorative')}
              >
                <Palette size={13} strokeWidth={1.6} />
                <span>Decorative Cover</span>
              </button>
              <button
                type="button"
                className={`segmented__item ${
                  coverType === 'image' ? 'segmented__item--active' : ''
                }`}
                onClick={() => setCoverType('image')}
              >
                <ImagePlus size={13} strokeWidth={1.6} />
                <span>Cover Image</span>
              </button>
            </div>

            {coverType === 'decorative' ? (
              <div className="cover-theme-grid">
                {DECORATIVE_THEMES.map((theme) => (
                  <button
                    key={theme.id}
                    type="button"
                    className={`cover-theme-option ${
                      coverTheme === theme.id ? 'cover-theme-option--active' : ''
                    }`}
                    onClick={() => setCoverTheme(theme.id)}
                  >
                    <div
                      className={`cover-theme-option__swatch ${theme.bgClass}`}
                    >
                      <CollectionMotif variant={theme.id} />
                    </div>
                    <span className="cover-theme-option__label">
                      {theme.label}
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="cover-image-picker">
                {coverImage ? (
                  <div className="cover-image-preview">
                    <img src={coverImage.dataUrl} alt={coverImage.name} />
                    <div className="cover-image-preview__bar">
                      <span>{coverImage.name}</span>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() => fileInputRef.current?.click()}
                        >
                          Replace
                        </Button>
                        <Button
                          type="button"
                          variant="blush"
                          size="sm"
                          onClick={() => setCoverImage(undefined)}
                        >
                          <Trash2 size={13} strokeWidth={1.6} />
                        </Button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="upload-dropzone">
                    <div className="upload-dropzone__icon">
                      <ImagePlus size={19} strokeWidth={1.6} />
                    </div>
                    <div className="upload-dropzone__body">
                      <p className="upload-dropzone__title">
                        Choose a cover photograph
                      </p>
                      <p className="upload-dropzone__sub">
                        Stored locally in IndexedDB (max 8 MB)
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      Upload Image
                    </Button>
                  </div>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => void handleCoverFile(e.target.files)}
                />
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
                : editingCollection
                ? 'Save Changes'
                : 'Create Collection'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
