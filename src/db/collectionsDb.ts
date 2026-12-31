import type { CollectionRecord } from '../types/collection';
import { runStoreTransaction, STORE_NAMES } from './indexedDb';

export async function getAllCollectionsFromDb(): Promise<CollectionRecord[]> {
  const items = await runStoreTransaction<CollectionRecord[]>(
    STORE_NAMES.COLLECTIONS,
    'readonly',
    (store) => store.getAll()
  );
  return Array.isArray(items) ? items : [];
}

export async function getCollectionByIdFromDb(
  id: string
): Promise<CollectionRecord | undefined> {
  return runStoreTransaction<CollectionRecord | undefined>(
    STORE_NAMES.COLLECTIONS,
    'readonly',
    (store) => store.get(id)
  );
}

export async function putCollectionInDb(
  collection: CollectionRecord
): Promise<CollectionRecord> {
  await runStoreTransaction<IDBValidKey>(
    STORE_NAMES.COLLECTIONS,
    'readwrite',
    (store) => store.put(collection)
  );
  return collection;
}

export async function deleteCollectionFromDb(id: string): Promise<void> {
  await runStoreTransaction<undefined>(
    STORE_NAMES.COLLECTIONS,
    'readwrite',
    (store) => store.delete(id)
  );
}
