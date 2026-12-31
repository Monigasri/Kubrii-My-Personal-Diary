export const SPECIAL_DATE_CATEGORIES = [
  'Birthday',
  'Anniversary',
  'Personal Milestone',
  'Other',
] as const;

export type SpecialDateCategory = (typeof SPECIAL_DATE_CATEGORIES)[number] | string;

export interface SpecialDateRecord {
  id: string;
  name: string;
  date: string; // YYYY-MM-DD
  description: string;
  category: SpecialDateCategory;
  createdAt: string; // ISO timestamp
  updatedAt: string; // ISO timestamp
}

export interface SpecialDateInput {
  id?: string;
  createdAt?: string;
  name: string;
  date: string;
  description: string;
  category: SpecialDateCategory;
}
