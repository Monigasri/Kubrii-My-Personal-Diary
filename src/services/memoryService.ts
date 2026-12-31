import {
  deleteMemoryFromDb,
  getAllMemoriesFromDb,
  getMemoryByIdFromDb,
  putMemoryInDb,
} from '../db/memoriesDb';
import type {
  MemoryFilter,
  MemoryInput,
  MemoryItem,
} from '../types/memory';
import { createRecordId, getTodayDate } from '../utils/media';

function sortMemories(items: MemoryItem[]): MemoryItem[] {
  return [...items].sort((a, b) => {
    if (a.date !== b.date) {
      return b.date.localeCompare(a.date);
    }
    return b.updatedAt.localeCompare(a.updatedAt);
  });
}

export const memoryService = {
  async listMemories(): Promise<MemoryItem[]> {
    const items = await getAllMemoriesFromDb();
    return sortMemories(items);
  },

  async getMemory(id: string): Promise<MemoryItem | null> {
    const item = await getMemoryByIdFromDb(id);
    return item ?? null;
  },

  async saveMemory(input: MemoryInput): Promise<MemoryItem> {
    const now = new Date().toISOString();
    const record: MemoryItem = {
      id: input.id ?? createRecordId('mem'),
      title: input.title.trim(),
      date: input.date || getTodayDate(),
      description: input.description.trim(),
      category: input.category.trim() || 'Moments',
      photos: input.photos ?? [],
      createdAt: input.createdAt ?? now,
      updatedAt: now,
    };
    await putMemoryInDb(record);
    return record;
  },

  async deleteMemory(id: string): Promise<void> {
    await deleteMemoryFromDb(id);
    const { collectionService } = await import('./collectionService');
    await collectionService.removeItemFromAllCollections('memory', id);
  },

  filterMemories(items: MemoryItem[], filter: MemoryFilter): MemoryItem[] {
    const query = filter.query.trim().toLowerCase();
    return sortMemories(
      items.filter((item) => {
        if (filter.category !== 'all' && item.category !== filter.category) {
          return false;
        }
        if (query) {
          const inTitle = item.title.toLowerCase().includes(query);
          const inDesc = item.description.toLowerCase().includes(query);
          const inCategory = item.category.toLowerCase().includes(query);
          if (!inTitle && !inDesc && !inCategory) {
            return false;
          }
        }
        return true;
      })
    );
  },
};
