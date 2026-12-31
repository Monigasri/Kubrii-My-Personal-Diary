import type { LetterRecord } from '../types/letter';
import { runStoreTransaction, STORE_NAMES } from './indexedDb';

export async function getAllLettersFromDb(): Promise<LetterRecord[]> {
  const items = await runStoreTransaction<LetterRecord[]>(
    STORE_NAMES.LETTERS,
    'readonly',
    (store) => store.getAll()
  );
  return Array.isArray(items) ? items : [];
}

export async function putLetterInDb(letter: LetterRecord): Promise<LetterRecord> {
  await runStoreTransaction<IDBValidKey>(
    STORE_NAMES.LETTERS,
    'readwrite',
    (store) => store.put(letter)
  );
  return letter;
}

export async function deleteLetterFromDb(id: string): Promise<void> {
  await runStoreTransaction<undefined>(
    STORE_NAMES.LETTERS,
    'readwrite',
    (store) => store.delete(id)
  );
}
