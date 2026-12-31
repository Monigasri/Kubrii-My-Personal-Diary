export type DiaryStatus = 'draft' | 'saved';

export const DIARY_CATEGORIES = [
  'Reflections',
  'Daily Life',
  'Notes',
  'Ideas',
  'Keepsakes',
] as const;

export type DiaryCategory = (typeof DIARY_CATEGORIES)[number] | string;

export interface DiaryAttachment {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  dataUrl: string;
  createdAt: string;
}

export interface DiaryEntry {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  category: DiaryCategory;
  contentHtml: string;
  contentText: string;
  attachments: DiaryAttachment[];
  status: DiaryStatus;
  createdAt: string; // ISO timestamp
  updatedAt: string; // ISO timestamp
}

export interface DiaryEntryInput {
  id?: string;
  title: string;
  date: string;
  category: DiaryCategory;
  contentHtml: string;
  attachments: DiaryAttachment[];
  status: DiaryStatus;
  createdAt?: string;
}

export interface DiaryFilter {
  query: string;
  category: string; // 'all' or category name
  date: string; // '' or 'YYYY-MM-DD'
  status: 'all' | DiaryStatus;
}
