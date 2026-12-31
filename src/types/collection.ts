export type CollectionCoverType = 'decorative' | 'image';

export type CollectionCoverTheme = 'lavender' | 'blush' | 'ivory' | 'stars';

export interface CollectionCoverImage {
  name: string;
  mimeType: string;
  size: number;
  dataUrl: string;
}

export type CollectionItemType = 'diary' | 'memory';

export interface CollectionItemRef {
  type: CollectionItemType;
  id: string;
  addedAt: string; // ISO timestamp
}

export interface CollectionRecord {
  id: string;
  title: string;
  description: string;
  coverType: CollectionCoverType;
  coverTheme: CollectionCoverTheme;
  coverImage?: CollectionCoverImage;
  items: CollectionItemRef[];
  createdAt: string; // ISO timestamp
  updatedAt: string; // ISO timestamp
}

export interface CollectionInput {
  id?: string;
  createdAt?: string;
  title: string;
  description: string;
  coverType: CollectionCoverType;
  coverTheme: CollectionCoverTheme;
  coverImage?: CollectionCoverImage;
  items: CollectionItemRef[];
}
