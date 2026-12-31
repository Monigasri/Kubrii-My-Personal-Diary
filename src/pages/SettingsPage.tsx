import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Database,
  Download,
  HardDrive,
  LayoutTemplate,
  Loader2,
  Palette,
  Sparkles,
  SunMoon,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type {
  BackupSummary,
  FontSizeOption,
  KubriiBackupPayload,
  KubriiSettings,
  LayoutDensity,
  StorageInfo,
  ThemeVariant,
} from '../types/settings';
import {
  DEFAULT_SETTINGS,
  settingsService,
} from '../services/settingsService';
import {
  backupService,
  validateBackupPayload,
} from '../services/backupService';
import { formatFileSize } from '../services/diaryService';
import { PageHeader } from '../components/ui/PageHeader';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Chip } from '../components/ui/Chip';

const SETTINGS_NAV = [
  { id: 'theme', label: 'Theme', icon: Palette },
  { id: 'appearance', label: 'Appearance & Preview', icon: SunMoon },
  { id: 'layout', label: 'Layout preferences', icon: LayoutTemplate },
  { id: 'data', label: 'Backup & Restore', icon: Database },
  { id: 'storage', label: 'Data Management', icon: HardDrive },
];

const THEME_OPTIONS: Array<{
  id: ThemeVariant;
  name: string;
  tag: string;
  colors: string[];
}> = [
  {
    id: 'light-lavender',
    name: 'Light Lavender',
    tag: 'Soft & airy',
    colors: ['#F8F5FC', '#EFE6F7', '#BE9ED4', '#78578D'],
  },
  {
    id: 'rich-lavender',
    name: 'Rich Lavender',
    tag: 'Default Kubrii',
    colors: ['#F4EFF8', '#E4D4EF', '#8B679F', '#684B7B'],
  },
  {
    id: 'deep-lavender',
    name: 'Deep Lavender',
    tag: 'Rich & cozy',
    colors: ['#EDE5F4', '#DAC6EA', '#724F8B', '#523667'],
  },
];

export const SettingsPage: React.FC = () => {
  const [settings, setSettings] = useState<KubriiSettings>(DEFAULT_SETTINGS);
  const [storageInfo, setStorageInfo] = useState<StorageInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  // Import confirmation state
  const [pendingRestore, setPendingRestore] = useState<{
    payload: KubriiBackupPayload;
    summary: BackupSummary;
    filename: string;
  } | null>(null);

  // Clear-all-data strong confirmation state
  const [isClearModalOpen, setIsClearModalOpen] = useState(false);
  const [clearConfirmText, setClearConfirmText] = useState('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 4000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const loadAll = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [loadedSettings, info] = await Promise.all([
        settingsService.getSettings(),
        backupService.getStorageInfo(),
      ]);
      setSettings(loadedSettings);
      setStorageInfo(info);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load settings from IndexedDB.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const updateSetting = async <K extends keyof Omit<KubriiSettings, 'id' | 'updatedAt'>>(
    key: K,
    value: KubriiSettings[K]
  ) => {
    setError(null);
    const next = { ...settings, [key]: value };
    setSettings(next);
    try {
      const saved = await settingsService.saveSettings({
        theme: next.theme,
        fontSize: next.fontSize,
        density: next.density,
        paperGrain: next.paperGrain,
      });
      setSettings(saved);
      setNotice('Preferences saved.');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to save preferences to IndexedDB.'
      );
    }
  };

  const handleExportBackup = async () => {
    setIsBusy(true);
    setError(null);
    try {
      const payload = await backupService.createBackupPayload();
      const filename = backupService.downloadBackupFile(payload);
      setNotice(`Backup exported as "${filename}".`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to export backup.'
      );
    } finally {
      setIsBusy(false);
    }
  };

  const handleSelectBackupFile = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError(null);
    const file = files[0];

    try {
      const text = await file.text();
      const parsed: unknown = JSON.parse(text);
      const { payload, summary } = validateBackupPayload(parsed);
      setPendingRestore({ payload, summary, filename: file.name });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'The selected file is not a valid Kubrii JSON backup.'
      );
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleConfirmRestore = async () => {
    if (!pendingRestore) return;
    setIsBusy(true);
    setError(null);
    try {
      const restoredSettings = await backupService.restoreBackup(
        pendingRestore.payload
      );
      setSettings(restoredSettings);
      const info = await backupService.getStorageInfo();
      setStorageInfo(info);
      setPendingRestore(null);
      setNotice('Backup restored successfully. All Kubrii data is up to date.');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to restore backup.'
      );
    } finally {
      setIsBusy(false);
    }
  };

  const handleConfirmClearAll = async () => {
    if (clearConfirmText.trim().toUpperCase() !== 'DELETE') return;
    setIsBusy(true);
    setError(null);
    try {
      await backupService.clearAllData();
      setSettings({ ...DEFAULT_SETTINGS });
      const info = await backupService.getStorageInfo();
      setStorageInfo(info);
      setIsClearModalOpen(false);
      setClearConfirmText('');
      setNotice('All local Kubrii data has been permanently cleared.');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to clear local data.'
      );
    } finally {
      setIsBusy(false);
    }
  };

  const usagePercent =
    storageInfo?.supported &&
    storageInfo.usageBytes !== undefined &&
    storageInfo.quotaBytes
      ? Math.min(
          100,
          Math.max(1, Math.round((storageInfo.usageBytes / storageInfo.quotaBytes) * 100))
        )
      : null;

  return (
    <div className="page-enter">
      <PageHeader
        eyebrow="Preferences & Storage"
        title="Settings"
        subtitle="Customize your lavender theme, typography, layout density, and manage local IndexedDB backups."
        actions={
          <Chip variant="muted">
            <Sparkles size={12} strokeWidth={1.6} />
            <span>Saved in IndexedDB</span>
          </Chip>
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

      {error && (
        <div className="diary-banner diary-banner--error" role="alert">
          <AlertCircle size={16} strokeWidth={1.7} />
          <span>{error}</span>
          <button
            type="button"
            className="diary-banner__close"
            onClick={() => setError(null)}
            aria-label="Dismiss error"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {isLoading ? (
        <div className="diary-state-shell" role="status">
          <Loader2 size={28} strokeWidth={1.6} className="spin-icon" />
          <p className="diary-state-shell__text">Loading preferences…</p>
        </div>
      ) : (
        <div className="settings-layout">
          <nav className="settings-nav" aria-label="Settings sections">
            {SETTINGS_NAV.map((item, idx) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className={`settings-nav__item ${
                    idx === 0 ? 'settings-nav__item--active' : ''
                  }`}
                >
                  <Icon size={16} strokeWidth={1.55} />
                  <span>{item.label}</span>
                </a>
              );
            })}
          </nav>

          <div className="settings-sections">
            {/* 1. Theme */}
            <div id="theme">
              <Card variant="soft">
                <CardHeader
                  title="Theme"
                  subtitle="Choose your preferred lavender palette"
                />
                <div className="theme-swatches" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
                  {THEME_OPTIONS.map((option) => {
                    const isActive = settings.theme === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        className={`swatch-card ${isActive ? 'swatch-card--active' : ''}`}
                        onClick={() => void updateSetting('theme', option.id)}
                        aria-pressed={isActive}
                      >
                        <div className="swatch-card__preview" aria-hidden="true">
                          {option.colors.map((hex) => (
                            <span key={hex} style={{ backgroundColor: hex }} />
                          ))}
                        </div>
                        <span className="swatch-card__name">{option.name}</span>
                        <span className="swatch-card__tag">
                          {isActive ? 'Active' : option.tag}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </Card>
            </div>

            {/* 2. Appearance & Live Preview */}
            <div id="appearance">
              <Card>
                <CardHeader
                  title="Appearance & Preview"
                  subtitle="Adjust font size, paper texture, and preview your look"
                />

                <div className="settings-row">
                  <div className="settings-row__info">
                    <p className="settings-row__label">Font size</p>
                    <p className="settings-row__desc">
                      Scales headings and body text across the entire journal
                    </p>
                  </div>
                  <div className="segmented" role="group" aria-label="Font size">
                    {(['small', 'medium', 'large'] as FontSizeOption[]).map((size) => (
                      <button
                        key={size}
                        type="button"
                        className={`segmented__item ${
                          settings.fontSize === size ? 'segmented__item--active' : ''
                        }`}
                        onClick={() => void updateSetting('fontSize', size)}
                      >
                        {size.charAt(0).toUpperCase() + size.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="settings-row">
                  <div className="settings-row__info">
                    <p className="settings-row__label">Paper grain texture</p>
                    <p className="settings-row__desc">
                      Subtle editorial paper finish across journal cards and canvas
                    </p>
                  </div>
                  <button
                    type="button"
                    className={`toggle-pill ${settings.paperGrain ? 'toggle-pill--on' : ''}`}
                    role="switch"
                    aria-checked={settings.paperGrain}
                    aria-label="Paper grain texture"
                    onClick={() =>
                      void updateSetting('paperGrain', !settings.paperGrain)
                    }
                  />
                </div>

                {/* Live Appearance Preview */}
                <div className="appearance-preview" aria-label="Live appearance preview">
                  <div className="appearance-preview__header">
                    <span className="appearance-preview__eyebrow">
                      Live Appearance Preview
                    </span>
                    <Chip variant="active">{settings.theme.replace('-', ' ')}</Chip>
                  </div>
                  <h3 className="appearance-preview__title">
                    Quiet pages in your chosen palette
                  </h3>
                  <p className="appearance-preview__body">
                    This preview updates immediately as you switch themes, font
                    size, and layout density.
                  </p>
                  <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
                    <Button variant="primary" size="sm">
                      Primary Action
                    </Button>
                    <Button variant="secondary" size="sm">
                      Secondary
                    </Button>
                  </div>
                </div>
              </Card>
            </div>

            {/* 3. Layout Preferences */}
            <div id="layout">
              <Card>
                <CardHeader
                  title="Layout preferences"
                  subtitle="Control spacing and card breathing room"
                />
                <div className="settings-row">
                  <div className="settings-row__info">
                    <p className="settings-row__label">Visual density</p>
                    <p className="settings-row__desc">
                      Choose spacious editorial margins, comfortable, or compact
                    </p>
                  </div>
                  <div className="segmented" role="group" aria-label="Layout density">
                    {(['spacious', 'comfortable', 'compact'] as LayoutDensity[]).map(
                      (density) => (
                        <button
                          key={density}
                          type="button"
                          className={`segmented__item ${
                            settings.density === density
                              ? 'segmented__item--active'
                              : ''
                          }`}
                          onClick={() => void updateSetting('density', density)}
                        >
                          {density.charAt(0).toUpperCase() + density.slice(1)}
                        </button>
                      )
                    )}
                  </div>
                </div>
              </Card>
            </div>

            {/* 4. Backup & Restore */}
            <div id="data">
              <Card variant="soft">
                <CardHeader
                  title="Backup & Restore"
                  subtitle="Export all Kubrii data & media as JSON, or restore from a previous backup"
                />

                <div className="settings-row">
                  <div className="settings-row__info">
                    <p className="settings-row__label">Export JSON backup</p>
                    <p className="settings-row__desc">
                      Includes diary entries, memories, collections, letters,
                      special dates, profile, settings, and attached images
                    </p>
                  </div>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => void handleExportBackup()}
                    disabled={isBusy}
                  >
                    <Download size={14} strokeWidth={1.65} />
                    <span>Export Backup</span>
                  </Button>
                </div>

                <div className="settings-row">
                  <div className="settings-row__info">
                    <p className="settings-row__label">Import & restore backup</p>
                    <p className="settings-row__desc">
                      Validates the backup file and asks for confirmation before
                      replacing existing data
                    </p>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isBusy}
                  >
                    <Upload size={14} strokeWidth={1.65} />
                    <span>Import Backup</span>
                  </Button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/json,.json"
                    className="sr-only"
                    onChange={(e) => void handleSelectBackupFile(e.target.files)}
                  />
                </div>
              </Card>
            </div>

            {/* 5. Data Management & Storage Info */}
            <div id="storage">
              <Card>
                <CardHeader
                  title="Data Management"
                  subtitle="Local IndexedDB storage usage and destructive actions"
                />

                {storageInfo && (
                  <div className="storage-summary">
                    {storageInfo.supported &&
                    storageInfo.usageBytes !== undefined &&
                    storageInfo.quotaBytes ? (
                      <div className="storage-meter">
                        <div className="storage-meter__top">
                          <span>
                            IndexedDB usage:{' '}
                            <strong>{formatFileSize(storageInfo.usageBytes)}</strong>
                          </span>
                          <span>
                            Quota: {formatFileSize(storageInfo.quotaBytes)}
                          </span>
                        </div>
                        <div className="storage-meter__bar">
                          <div
                            className="storage-meter__fill"
                            style={{ width: `${usagePercent ?? 1}%` }}
                          />
                        </div>
                      </div>
                    ) : (
                      <p className="settings-row__desc" style={{ marginBottom: 12 }}>
                        Browser storage estimate API is not available in this
                        environment.
                      </p>
                    )}

                    <div className="storage-counts-grid">
                      <div className="storage-count-pill">
                        <strong>{storageInfo.counts.diaryEntries}</strong>
                        <span>Diary</span>
                      </div>
                      <div className="storage-count-pill">
                        <strong>{storageInfo.counts.memories}</strong>
                        <span>Memories</span>
                      </div>
                      <div className="storage-count-pill">
                        <strong>{storageInfo.counts.collections}</strong>
                        <span>Collections</span>
                      </div>
                      <div className="storage-count-pill">
                        <strong>{storageInfo.counts.letters}</strong>
                        <span>Letters</span>
                      </div>
                      <div className="storage-count-pill">
                        <strong>{storageInfo.counts.specialDates}</strong>
                        <span>Dates</span>
                      </div>
                    </div>
                  </div>
                )}

                <div className="settings-row" style={{ marginTop: 14 }}>
                  <div className="settings-row__info">
                    <p className="settings-row__label" style={{ color: '#7c3550' }}>
                      Clear all local data
                    </p>
                    <p className="settings-row__desc">
                      Permanently removes all diary entries, memories,
                      collections, letters, special dates, profile, and settings
                    </p>
                  </div>
                  <Button
                    variant="blush"
                    size="sm"
                    className="btn--danger-soft"
                    onClick={() => {
                      setClearConfirmText('');
                      setIsClearModalOpen(true);
                    }}
                    disabled={isBusy}
                  >
                    <Trash2 size={14} strokeWidth={1.65} />
                    <span>Clear All Data</span>
                  </Button>
                </div>
              </Card>
            </div>
          </div>
        </div>
      )}

      {/* Import / Restore Confirmation Modal */}
      {pendingRestore && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="restore-dialog-title"
          onClick={() => {
            if (!isBusy) setPendingRestore(null);
          }}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-card__head">
              <div className="modal-card__icon" aria-hidden="true">
                <AlertTriangle size={20} strokeWidth={1.6} />
              </div>
              <button
                type="button"
                className="modal-card__close"
                onClick={() => setPendingRestore(null)}
                disabled={isBusy}
                aria-label="Close restore confirmation"
              >
                <X size={17} />
              </button>
            </div>

            <h2 id="restore-dialog-title" className="modal-card__title">
              Replace existing data with backup?
            </h2>
            <p className="modal-card__desc">
              Restoring <strong>“{pendingRestore.filename}”</strong> will replace
              all current Kubrii data in IndexedDB with:
            </p>
            <ul className="restore-summary-list">
              <li>{pendingRestore.summary.diaryCount} diary entries</li>
              <li>{pendingRestore.summary.memoriesCount} memories</li>
              <li>{pendingRestore.summary.collectionsCount} collections</li>
              <li>{pendingRestore.summary.lettersCount} letters</li>
              <li>{pendingRestore.summary.specialDatesCount} special dates</li>
              <li>
                Profile: {pendingRestore.summary.hasProfile ? 'Included' : 'Empty'}
              </li>
            </ul>

            <div className="modal-card__actions">
              <Button
                variant="secondary"
                onClick={() => setPendingRestore(null)}
                disabled={isBusy}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={() => void handleConfirmRestore()}
                disabled={isBusy}
              >
                {isBusy ? 'Restoring…' : 'Restore Backup'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Strong Clear-All-Data Confirmation Modal */}
      {isClearModalOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="clear-dialog-title"
          onClick={() => {
            if (!isBusy) setIsClearModalOpen(false);
          }}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-card__head">
              <div className="modal-card__icon" aria-hidden="true">
                <Trash2 size={20} strokeWidth={1.6} />
              </div>
              <button
                type="button"
                className="modal-card__close"
                onClick={() => setIsClearModalOpen(false)}
                disabled={isBusy}
                aria-label="Close clear data dialog"
              >
                <X size={17} />
              </button>
            </div>

            <h2 id="clear-dialog-title" className="modal-card__title">
              Permanently clear all data?
            </h2>
            <p className="modal-card__desc">
              This will erase every diary entry, memory, photo, collection,
              letter, special date, profile, and preference from this browser.
              Type <strong>DELETE</strong> below to confirm.
            </p>

            <input
              type="text"
              className="studio-input"
              placeholder="Type DELETE to confirm"
              aria-label="Type DELETE to confirm"
              value={clearConfirmText}
              onChange={(e) => setClearConfirmText(e.target.value)}
              style={{ marginBottom: 'var(--space-5)' }}
            />

            <div className="modal-card__actions">
              <Button
                variant="secondary"
                onClick={() => setIsClearModalOpen(false)}
                disabled={isBusy}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                className="btn--danger"
                onClick={() => void handleConfirmClearAll()}
                disabled={
                  isBusy || clearConfirmText.trim().toUpperCase() !== 'DELETE'
                }
              >
                {isBusy ? 'Clearing…' : 'Clear Everything'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
