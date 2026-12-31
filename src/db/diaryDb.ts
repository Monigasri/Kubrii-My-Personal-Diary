import type { DiaryEntry } from '../types/diary';
import {
  openKubriiDatabase,
  runStoreTransaction,
  STORE_NAMES,
} from './indexedDb';

export function openDiaryDatabase(): Promise<IDBDatabase> {
  return openKubriiDatabase();
}

export async function getAllEntriesFromDb(): Promise<DiaryEntry[]> {
  const entries = await runStoreTransaction<DiaryEntry[]>(
    STORE_NAMES.DIARY_ENTRIES,
    'readonly',
    (store) => store.getAll()
  );
  return Array.isArray(entries) ? entries : [];
}

export async function getEntryByIdFromDb(
  id: string
): Promise<DiaryEntry | undefined> {
  return runStoreTransaction<DiaryEntry | undefined>(
    STORE_NAMES.DIARY_ENTRIES,
    'readonly',
    (store) => store.get(id)
  );
}

export async function putEntryInDb(entry: DiaryEntry): Promise<DiaryEntry> {
  await runStoreTransaction<IDBValidKey>(
    STORE_NAMES.DIARY_ENTRIES,
    'readwrite',
    (store) => store.put(entry)
  );
  return entry;
}

export async function deleteEntryFromDb(id: string): Promise<void> {
  await runStoreTransaction<undefined>(
    STORE_NAMES.DIARY_ENTRIES,
    'readwrite',
    (store) => store.delete(id)
  );
}
