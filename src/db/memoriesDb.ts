import type { MemoryItem } from '../types/memory';
import { runStoreTransaction, STORE_NAMES } from './indexedDb';

export async function getAllMemoriesFromDb(): Promise<MemoryItem[]> {
  const items = await runStoreTransaction<MemoryItem[]>(
    STORE_NAMES.MEMORIES,
    'readonly',
    (store) => store.getAll()
  );
  return Array.isArray(items) ? items : [];
}

export async function getMemoryByIdFromDb(
  id: string
): Promise<MemoryItem | undefined> {
  return runStoreTransaction<MemoryItem | undefined>(
    STORE_NAMES.MEMORIES,
    'readonly',
    (store) => store.get(id)
  );
}

export async function putMemoryInDb(memory: MemoryItem): Promise<MemoryItem> {
  await runStoreTransaction<IDBValidKey>(
    STORE_NAMES.MEMORIES,
    'readwrite',
    (store) => store.put(memory)
  );
  return memory;
}

export async function deleteMemoryFromDb(id: string): Promise<void> {
  await runStoreTransaction<undefined>(
    STORE_NAMES.MEMORIES,
    'readwrite',
    (store) => store.delete(id)
  );
}
