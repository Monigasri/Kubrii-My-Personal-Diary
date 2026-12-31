import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Camera,
  Check,
  CheckCircle2,
  Loader2,
  PenLine,
  Plus,
  RefreshCw,
  Trash2,
  UserRound,
  X,
} from 'lucide-react';
import type { AboutInfoField, AboutProfile } from '../types/about';
import { aboutService, createEmptyAboutProfile } from '../services/aboutService';
import { createRecordId, readImageFile } from '../utils/media';
import { PageHeader } from '../components/ui/PageHeader';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { PaperFlourish } from '../components/ui/PaperFlourish';

export const AboutPage: React.FC = () => {
  const [profile, setProfile] = useState<AboutProfile>(() =>
    createEmptyAboutProfile()
  );
  const [draft, setDraft] = useState<AboutProfile>(() =>
    createEmptyAboutProfile()
  );
  const [isEditing, setIsEditing] = useState(false);

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 3200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const loadProfile = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const loaded = await aboutService.getProfile();
      setProfile(loaded);
      setDraft(loaded);
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? err.message
          : 'Unable to load profile from IndexedDB.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  const handlePhotoUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setActionError(null);
    try {
      const imageData = await readImageFile(files[0]);
      const nextPhoto = {
        name: imageData.name,
        mimeType: imageData.mimeType,
        size: imageData.size,
        dataUrl: imageData.dataUrl,
      };
      if (isEditing) {
        setDraft((prev) => ({ ...prev, photo: nextPhoto }));
      } else {
        const saved = await aboutService.saveProfile({
          ...profile,
          photo: nextPhoto,
        });
        setProfile(saved);
        setDraft(saved);
        setNotice('Profile photo saved locally in IndexedDB.');
      }
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Unable to upload profile photo.'
      );
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleRemovePhoto = async () => {
    setActionError(null);
    if (isEditing) {
      setDraft((prev) => ({ ...prev, photo: undefined }));
      return;
    }
    try {
      const saved = await aboutService.saveProfile({
        ...profile,
        photo: undefined,
      });
      setProfile(saved);
      setDraft(saved);
      setNotice('Profile photo removed.');
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Unable to remove profile photo.'
      );
    }
  };

  const handleStartEdit = () => {
    setDraft(profile);
    setActionError(null);
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setDraft(profile);
    setActionError(null);
    setIsEditing(false);
  };

  const handleSaveProfile = async () => {
    setIsSaving(true);
    setActionError(null);
    try {
      const saved = await aboutService.saveProfile(draft);
      setProfile(saved);
      setDraft(saved);
      setIsEditing(false);
      setNotice('Profile saved permanently in IndexedDB.');
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Unable to save profile to IndexedDB.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddInfoField = () => {
    const newField: AboutInfoField = {
      id: createRecordId('info'),
      label: '',
      value: '',
    };
    setDraft((prev) => ({
      ...prev,
      infoFields: [...prev.infoFields, newField],
    }));
  };

  const handleUpdateInfoField = (
    id: string,
    key: 'label' | 'value',
    nextValue: string
  ) => {
    setDraft((prev) => ({
      ...prev,
      infoFields: prev.infoFields.map((field) =>
        field.id === id ? { ...field, [key]: nextValue } : field
      ),
    }));
  };

  const handleRemoveInfoField = (id: string) => {
    setDraft((prev) => ({
      ...prev,
      infoFields: prev.infoFields.filter((field) => field.id !== id),
    }));
  };

  const activeData = isEditing ? draft : profile;

  return (
    <div className="page-enter">
      <PageHeader
        eyebrow="Owner Profile"
        title="About"
        subtitle="Your personal space — kept blank until you add your own name, portrait, and notes in IndexedDB."
        actions={
          isEditing ? (
            <div style={{ display: 'flex', gap: 10 }}>
              <Button
                variant="ghost"
                onClick={handleCancelEdit}
                disabled={isSaving}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={() => void handleSaveProfile()}
                disabled={isSaving}
              >
                <Check size={15} strokeWidth={1.75} />
                <span>{isSaving ? 'Saving…' : 'Save Profile'}</span>
              </Button>
            </div>
          ) : (
            <Button variant="secondary" onClick={handleStartEdit}>
              <PenLine size={14} strokeWidth={1.6} />
              <span>Edit Profile</span>
            </Button>
          )
        }
      />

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

      {isLoading ? (
        <div className="diary-state-shell" role="status">
          <Loader2 size={28} strokeWidth={1.6} className="spin-icon" />
          <p className="diary-state-shell__text">Loading profile…</p>
        </div>
      ) : loadError ? (
        <div className="diary-state-shell diary-state-shell--error" role="alert">
          <AlertCircle size={28} strokeWidth={1.6} />
          <p className="diary-state-shell__text">{loadError}</p>
          <Button variant="primary" size="sm" onClick={() => void loadProfile()}>
            <RefreshCw size={14} />
            <span>Try Again</span>
          </Button>
        </div>
      ) : (
        <>
          {/* Profile Photo + Identity Header */}
          <Card variant="soft" className="about-hero">
            <div className="profile-frame" aria-label="Profile portrait">
              {activeData.photo ? (
                <img
                  src={activeData.photo.dataUrl}
                  alt={activeData.name || 'Profile portrait'}
                  className="profile-frame__img"
                />
              ) : (
                <>
                  <UserRound size={44} strokeWidth={1.25} />
                  <span style={{ fontSize: 'var(--text-xs)' }}>
                    Photo placeholder
                  </span>
                </>
              )}
              <button
                type="button"
                className="profile-frame__badge"
                onClick={() => fileInputRef.current?.click()}
                title="Upload profile photo"
                aria-label="Upload profile photo"
              >
                <Camera size={14} strokeWidth={1.6} />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => void handlePhotoUpload(e.target.files)}
              />
            </div>

            <div style={{ minWidth: 0 }}>
              {isEditing ? (
                <div className="studio-form" style={{ gap: 12 }}>
                  <div className="studio-field-row">
                    <div className="studio-field">
                      <label htmlFor="about-name" className="studio-field__label">
                        Name
                      </label>
                      <input
                        id="about-name"
                        type="text"
                        className="studio-input"
                        placeholder="Your name..."
                        value={draft.name}
                        onChange={(e) =>
                          setDraft((prev) => ({ ...prev, name: e.target.value }))
                        }
                      />
                    </div>
                    <div className="studio-field">
                      <label htmlFor="about-subtitle" className="studio-field__label">
                        Subtitle / Handle
                      </label>
                      <input
                        id="about-subtitle"
                        type="text"
                        className="studio-input"
                        placeholder="Subtitle or handle..."
                        value={draft.subtitle}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            subtitle: e.target.value,
                          }))
                        }
                      />
                    </div>
                  </div>
                  <div className="studio-field">
                    <label htmlFor="about-intro" className="studio-field__label">
                      Short Introduction
                    </label>
                    <textarea
                      id="about-intro"
                      rows={2}
                      className="studio-input studio-textarea"
                      placeholder="A brief introduction..."
                      value={draft.intro}
                      onChange={(e) =>
                        setDraft((prev) => ({ ...prev, intro: e.target.value }))
                      }
                    />
                  </div>
                </div>
              ) : (
                <>
                  <h2 className="about-identity__name">
                    {profile.name || 'Your Name Here'}
                  </h2>
                  <p className="about-identity__handle">
                    {profile.subtitle ||
                      'Personal subtitle or handle placeholder'}
                  </p>
                  <div className="about-identity__bio-box">
                    {profile.intro ||
                      'Short introduction placeholder — click Edit Profile to add a gentle sentence or two.'}
                  </div>
                </>
              )}

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 12 }}>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                >
                  {activeData.photo ? 'Change Portrait' : 'Upload Portrait'}
                </Button>
                {activeData.photo && (
                  <Button
                    variant="blush"
                    size="sm"
                    onClick={() => void handleRemovePhoto()}
                  >
                    Remove Photo
                  </Button>
                )}
              </div>
            </div>
          </Card>

          <PaperFlourish />

          {/* Personal Information Cards */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <h2 className="font-serif" style={{ fontSize: '1.5rem', fontWeight: 600 }}>
              Personal Information
            </h2>
            {isEditing && (
              <Button variant="secondary" size="sm" onClick={handleAddInfoField}>
                <Plus size={14} strokeWidth={1.7} />
                <span>Add Field</span>
              </Button>
            )}
          </div>

          {activeData.infoFields.length === 0 ? (
            <div style={{ marginBottom: 'var(--space-6)', textAlign: 'center' }}>
              <Card variant="dashed">
                <p style={{ color: 'var(--color-ink-soft)', fontSize: 'var(--text-sm)', fontStyle: 'italic' }}>
                  {isEditing
                    ? 'Click "Add Field" to create custom personal-information cards.'
                    : 'No personal information added yet. Click Edit Profile to add your own fields.'}
                </p>
              </Card>
            </div>
          ) : (
            <div className="about-info-grid">
              {activeData.infoFields.map((field) => (
                <Card
                  key={field.id}
                  padding="compact"
                  className="info-placeholder-card"
                >
                  {isEditing ? (
                    <div className="studio-form" style={{ gap: 8 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <input
                          type="text"
                          className="studio-input"
                          placeholder="Label (e.g. City)"
                          value={field.label}
                          onChange={(e) =>
                            handleUpdateInfoField(field.id, 'label', e.target.value)
                          }
                          style={{ padding: '7px 10px', fontSize: 'var(--text-xs)' }}
                        />
                        <button
                          type="button"
                          className="diary-icon-action diary-icon-action--danger"
                          onClick={() => handleRemoveInfoField(field.id)}
                          aria-label="Remove field"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                      <input
                        type="text"
                        className="studio-input"
                        placeholder="Value..."
                        value={field.value}
                        onChange={(e) =>
                          handleUpdateInfoField(field.id, 'value', e.target.value)
                        }
                        style={{ padding: '8px 10px' }}
                      />
                    </div>
                  ) : (
                    <>
                      <div className="info-placeholder-card__head">
                        <span className="info-placeholder-card__label">
                          {field.label || 'Field'}
                        </span>
                      </div>
                      <div className="info-placeholder-card__value">
                        {field.value || 'Not added yet'}
                      </div>
                    </>
                  )}
                </Card>
              ))}
            </div>
          )}

          {/* Biography Section */}
          <Card className="about-bio-section">
            <CardHeader
              title="Biography"
              subtitle="Long-form personal story"
              action={
                !isEditing ? (
                  <Button variant="ghost" size="sm" onClick={handleStartEdit}>
                    <PenLine size={13} strokeWidth={1.6} />
                    <span>Edit</span>
                  </Button>
                ) : undefined
              }
            />
            {isEditing ? (
              <textarea
                rows={6}
                className="studio-input studio-textarea"
                placeholder="Write your biography here..."
                value={draft.biography}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, biography: e.target.value }))
                }
              />
            ) : profile.biography ? (
              <p className="about-biography-text">{profile.biography}</p>
            ) : (
              <div
                className="card--dashed"
                style={{
                  padding: 'var(--space-8) var(--space-6)',
                  borderRadius: 'var(--radius-md)',
                  textAlign: 'center',
                  color: 'var(--color-ink-soft)',
                  fontStyle: 'italic',
                  fontSize: 'var(--text-sm)',
                }}
              >
                This biography section is intentionally left empty. Click Edit
                Profile to add your personal story.
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
};
