import { openKubriiDatabase, STORE_NAMES } from '../db/indexedDb';
import { getAllEntriesFromDb } from '../db/diaryDb';
import { getAllMemoriesFromDb } from '../db/memoriesDb';
import { getAllCollectionsFromDb } from '../db/collectionsDb';
import { getAllLettersFromDb } from '../db/lettersDb';
import { getAllSpecialDatesFromDb } from '../db/specialDatesDb';
import { getAboutProfileFromDb } from '../db/aboutDb';
import { getSettingsFromDb } from '../db/settingsDb';
import {
  applySettingsToDocument,
  DEFAULT_SETTINGS,
} from './settingsService';
import type {
  BackupSummary,
  KubriiBackupPayload,
  KubriiSettings,
  StorageInfo,
} from '../types/settings';
import { getTodayDate } from '../utils/media';

const ALL_STORES = [
  STORE_NAMES.DIARY_ENTRIES,
  STORE_NAMES.MEMORIES,
  STORE_NAMES.COLLECTIONS,
  STORE_NAMES.LETTERS,
  STORE_NAMES.SPECIAL_DATES,
  STORE_NAMES.ABOUT_PROFILE,
  STORE_NAMES.SETTINGS,
] as const;

export function validateBackupPayload(raw: unknown): {
  payload: KubriiBackupPayload;
  summary: BackupSummary;
} {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Invalid backup file: expected a JSON object.');
  }

  const obj = raw as Record<string, unknown>;
  if (obj.app !== 'kubrii') {
    throw new Error(
      'Invalid backup file: this file does not appear to be a Kubrii backup.'
    );
  }

  if (obj.backupVersion !== 1) {
    throw new Error(
      `Unsupported backup version (${String(obj.backupVersion)}).`
    );
  }

  if (!obj.data || typeof obj.data !== 'object') {
    throw new Error('Invalid backup file: missing "data" section.');
  }

  const data = obj.data as Record<string, unknown>;
  const arrayKeys = [
    'diaryEntries',
    'memories',
    'collections',
    'letters',
    'specialDates',
  ] as const;

  for (const key of arrayKeys) {
    if (!Array.isArray(data[key])) {
      throw new Error(`Invalid backup file: "${key}" must be an array.`);
    }
  }

  const payload = raw as KubriiBackupPayload;
  const summary: BackupSummary = {
    diaryCount: payload.data.diaryEntries.length,
    memoriesCount: payload.data.memories.length,
    collectionsCount: payload.data.collections.length,
    lettersCount: payload.data.letters.length,
    specialDatesCount: payload.data.specialDates.length,
    hasProfile: Boolean(payload.data.aboutProfile),
    hasSettings: Boolean(payload.data.settings),
    exportedAt:
      typeof payload.exportedAt === 'string' ? payload.exportedAt : '',
  };

  return { payload, summary };
}

export const backupService = {
  async createBackupPayload(): Promise<KubriiBackupPayload> {
    const [
      diaryEntries,
      memories,
      collections,
      letters,
      specialDates,
      aboutProfile,
      settings,
    ] = await Promise.all([
      getAllEntriesFromDb(),
      getAllMemoriesFromDb(),
      getAllCollectionsFromDb(),
      getAllLettersFromDb(),
      getAllSpecialDatesFromDb(),
      getAboutProfileFromDb(),
      getSettingsFromDb(),
    ]);

    return {
      app: 'kubrii',
      backupVersion: 1,
      exportedAt: new Date().toISOString(),
      data: {
        diaryEntries,
        memories,
        collections,
        letters,
        specialDates,
        aboutProfile: aboutProfile ?? null,
        settings: settings ?? null,
      },
    };
  },

  downloadBackupFile(payload: KubriiBackupPayload): string {
    const json = JSON.stringify(payload, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const filename = `kubrii-backup-${getTodayDate()}.json`;

    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    return filename;
  },

  async restoreBackup(payload: KubriiBackupPayload): Promise<KubriiSettings> {
    const db = await openKubriiDatabase();

    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction([...ALL_STORES], 'readwrite');

      tx.oncomplete = () => resolve();
      tx.onerror = () =>
        reject(tx.error ?? new Error('Failed to restore backup into IndexedDB.'));
      tx.onabort = () =>
        reject(
          tx.error ??
            new Error('Backup restore was aborted. Storage quota may be full.')
        );

      for (const storeName of ALL_STORES) {
        tx.objectStore(storeName).clear();
      }

      const diaryStore = tx.objectStore(STORE_NAMES.DIARY_ENTRIES);
      for (const item of payload.data.diaryEntries) {
        diaryStore.put(item);
      }

      const memoriesStore = tx.objectStore(STORE_NAMES.MEMORIES);
      for (const item of payload.data.memories) {
        memoriesStore.put(item);
      }

      const collectionsStore = tx.objectStore(STORE_NAMES.COLLECTIONS);
      for (const item of payload.data.collections) {
        collectionsStore.put(item);
      }

      const lettersStore = tx.objectStore(STORE_NAMES.LETTERS);
      for (const item of payload.data.letters) {
        lettersStore.put(item);
      }

      const datesStore = tx.objectStore(STORE_NAMES.SPECIAL_DATES);
      for (const item of payload.data.specialDates) {
        datesStore.put(item);
      }

      if (payload.data.aboutProfile) {
        tx.objectStore(STORE_NAMES.ABOUT_PROFILE).put(payload.data.aboutProfile);
      }

      if (payload.data.settings) {
        tx.objectStore(STORE_NAMES.SETTINGS).put(payload.data.settings);
      }
    });

    const restoredSettings = payload.data.settings ?? { ...DEFAULT_SETTINGS };
    applySettingsToDocument(restoredSettings);
    return restoredSettings;
  },

  async clearAllData(): Promise<void> {
    const db = await openKubriiDatabase();

    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction([...ALL_STORES], 'readwrite');
      tx.oncomplete = () => resolve();
      tx.onerror = () =>
        reject(tx.error ?? new Error('Failed to clear IndexedDB data.'));
      tx.onabort = () =>
        reject(tx.error ?? new Error('Clear data operation was aborted.'));

      for (const storeName of ALL_STORES) {
        tx.objectStore(storeName).clear();
      }
    });

    applySettingsToDocument(DEFAULT_SETTINGS);
  },

  async getStorageInfo(): Promise<StorageInfo> {
    const [diaryEntries, memories, collections, letters, specialDates] =
      await Promise.all([
        getAllEntriesFromDb(),
        getAllMemoriesFromDb(),
        getAllCollectionsFromDb(),
        getAllLettersFromDb(),
        getAllSpecialDatesFromDb(),
      ]);

    let supported = false;
    let usageBytes: number | undefined;
    let quotaBytes: number | undefined;

    if (
      typeof navigator !== 'undefined' &&
      navigator.storage &&
      typeof navigator.storage.estimate === 'function'
    ) {
      try {
        const estimate = await navigator.storage.estimate();
        supported = true;
        usageBytes = estimate.usage;
        quotaBytes = estimate.quota;
      } catch {
        supported = false;
      }
    }

    return {
      supported,
      usageBytes,
      quotaBytes,
      counts: {
        diaryEntries: diaryEntries.length,
        memories: memories.length,
        collections: collections.length,
        letters: letters.length,
        specialDates: specialDates.length,
      },
    };
  },
};
