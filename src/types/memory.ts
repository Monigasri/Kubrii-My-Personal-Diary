export const MEMORY_CATEGORIES = [
  'Moments',
  'Places',
  'Nature',
  'Celebrations',
  'Everyday',
  'Keepsakes',
] as const;

export type MemoryCategory = (typeof MEMORY_CATEGORIES)[number] | string;

export interface MemoryPhoto {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  dataUrl: string;
  createdAt: string;
}

export interface MemoryItem {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  description: string;
  category: MemoryCategory;
  photos: MemoryPhoto[];
  createdAt: string; // ISO timestamp
  updatedAt: string; // ISO timestamp
}

export interface MemoryInput {
  id?: string;
  createdAt?: string;
  title: string;
  date: string;
  description: string;
  category: MemoryCategory;
  photos: MemoryPhoto[];
}

export interface MemoryFilter {
  query: string;
  category: string; // 'all' or category name
}
