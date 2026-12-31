import {
  deleteCollectionFromDb,
  getAllCollectionsFromDb,
  getCollectionByIdFromDb,
  putCollectionInDb,
} from '../db/collectionsDb';
import type {
  CollectionInput,
  CollectionItemType,
  CollectionRecord,
} from '../types/collection';
import type { DiaryEntry } from '../types/diary';
import type { MemoryItem } from '../types/memory';
import { createRecordId } from '../utils/media';

function sortCollections(items: CollectionRecord[]): CollectionRecord[] {
  return [...items].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export interface ResolvedCollectionCounts {
  diaryCount: number;
  memoryCount: number;
  totalCount: number;
}

export function getResolvedCollectionCounts(
  collection: CollectionRecord,
  diaryIds: Set<string>,
  memoryIds: Set<string>
): ResolvedCollectionCounts {
  let diaryCount = 0;
  let memoryCount = 0;
  for (const ref of collection.items) {
    if (ref.type === 'diary' && diaryIds.has(ref.id)) {
      diaryCount += 1;
    } else if (ref.type === 'memory' && memoryIds.has(ref.id)) {
      memoryCount += 1;
    }
  }
  return {
    diaryCount,
    memoryCount,
    totalCount: diaryCount + memoryCount,
  };
}

export function resolveCollectionContents(
  collection: CollectionRecord,
  diaryEntries: DiaryEntry[],
  memories: MemoryItem[]
): { diaryItems: DiaryEntry[]; memoryItems: MemoryItem[] } {
  const diaryMap = new Map(diaryEntries.map((entry) => [entry.id, entry]));
  const memoryMap = new Map(memories.map((memory) => [memory.id, memory]));

  const diaryItems: DiaryEntry[] = [];
  const memoryItems: MemoryItem[] = [];

  for (const ref of collection.items) {
    if (ref.type === 'diary') {
      const entry = diaryMap.get(ref.id);
      if (entry) diaryItems.push(entry);
    } else if (ref.type === 'memory') {
      const memory = memoryMap.get(ref.id);
      if (memory) memoryItems.push(memory);
    }
  }

  return { diaryItems, memoryItems };
}

export const collectionService = {
  async listCollections(): Promise<CollectionRecord[]> {
    const items = await getAllCollectionsFromDb();
    return sortCollections(items);
  },

  async getCollection(id: string): Promise<CollectionRecord | null> {
    const item = await getCollectionByIdFromDb(id);
    return item ?? null;
  },

  async saveCollection(input: CollectionInput): Promise<CollectionRecord> {
    const now = new Date().toISOString();
    const record: CollectionRecord = {
      id: input.id ?? createRecordId('col'),
      title: input.title.trim(),
      description: input.description.trim(),
      coverType: input.coverType,
      coverTheme: input.coverTheme,
      coverImage: input.coverType === 'image' ? input.coverImage : undefined,
      items: input.items ?? [],
      createdAt: input.createdAt ?? now,
      updatedAt: now,
    };
    await putCollectionInDb(record);
    return record;
  },

  async deleteCollection(id: string): Promise<void> {
    await deleteCollectionFromDb(id);
  },

  async addItem(
    collectionId: string,
    type: CollectionItemType,
    itemId: string
  ): Promise<CollectionRecord> {
    const existing = await getCollectionByIdFromDb(collectionId);
    if (!existing) {
      throw new Error('Collection could not be found.');
    }
    const alreadyPresent = existing.items.some(
      (ref) => ref.type === type && ref.id === itemId
    );
    if (alreadyPresent) return existing;

    const updated: CollectionRecord = {
      ...existing,
      items: [
        ...existing.items,
        { type, id: itemId, addedAt: new Date().toISOString() },
      ],
      updatedAt: new Date().toISOString(),
    };
    await putCollectionInDb(updated);
    return updated;
  },

  async removeItem(
    collectionId: string,
    type: CollectionItemType,
    itemId: string
  ): Promise<CollectionRecord> {
    const existing = await getCollectionByIdFromDb(collectionId);
    if (!existing) {
      throw new Error('Collection could not be found.');
    }
    const updated: CollectionRecord = {
      ...existing,
      items: existing.items.filter(
        (ref) => !(ref.type === type && ref.id === itemId)
      ),
      updatedAt: new Date().toISOString(),
    };
    await putCollectionInDb(updated);
    return updated;
  },

  async removeItemFromAllCollections(
    type: CollectionItemType,
    itemId: string
  ): Promise<void> {
    const collections = await getAllCollectionsFromDb();
    for (const collection of collections) {
      const nextItems = collection.items.filter(
        (ref) => !(ref.type === type && ref.id === itemId)
      );
      if (nextItems.length !== collection.items.length) {
        await putCollectionInDb({
          ...collection,
          items: nextItems,
          updatedAt: new Date().toISOString(),
        });
      }
    }
  },
};
