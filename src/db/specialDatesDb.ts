import type { SpecialDateRecord } from '../types/specialDate';
import { runStoreTransaction, STORE_NAMES } from './indexedDb';

export async function getAllSpecialDatesFromDb(): Promise<SpecialDateRecord[]> {
  const items = await runStoreTransaction<SpecialDateRecord[]>(
    STORE_NAMES.SPECIAL_DATES,
    'readonly',
    (store) => store.getAll()
  );
  return Array.isArray(items) ? items : [];
}

export async function putSpecialDateInDb(
  event: SpecialDateRecord
): Promise<SpecialDateRecord> {
  await runStoreTransaction<IDBValidKey>(
    STORE_NAMES.SPECIAL_DATES,
    'readwrite',
    (store) => store.put(event)
  );
  return event;
}

export async function deleteSpecialDateFromDb(id: string): Promise<void> {
  await runStoreTransaction<undefined>(
    STORE_NAMES.SPECIAL_DATES,
    'readwrite',
    (store) => store.delete(id)
  );
}
