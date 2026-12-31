export type LetterStatus = 'draft' | 'saved';

export interface LetterRecord {
  id: string;
  title: string;
  recipient: string;
  date: string; // YYYY-MM-DD
  content: string;
  signature: string;
  status: LetterStatus;
  createdAt: string; // ISO timestamp
  updatedAt: string; // ISO timestamp
}

export interface LetterInput {
  id?: string;
  createdAt?: string;
  title: string;
  recipient: string;
  date: string;
  content: string;
  signature: string;
  status: LetterStatus;
}
