import {
  deleteLetterFromDb,
  getAllLettersFromDb,
  putLetterInDb,
} from '../db/lettersDb';
import type { LetterInput, LetterRecord } from '../types/letter';
import { createRecordId, getTodayDate } from '../utils/media';

function sortLetters(items: LetterRecord[]): LetterRecord[] {
  return [...items].sort((a, b) => {
    if (a.date !== b.date) {
      return b.date.localeCompare(a.date);
    }
    return b.updatedAt.localeCompare(a.updatedAt);
  });
}

export const letterService = {
  async listLetters(): Promise<LetterRecord[]> {
    const items = await getAllLettersFromDb();
    return sortLetters(items);
  },

  async saveLetter(input: LetterInput): Promise<LetterRecord> {
    const now = new Date().toISOString();
    const record: LetterRecord = {
      id: input.id ?? createRecordId('ltr'),
      title: input.title.trim(),
      recipient: input.recipient.trim(),
      date: input.date || getTodayDate(),
      content: input.content,
      signature: input.signature.trim(),
      status: input.status,
      createdAt: input.createdAt ?? now,
      updatedAt: now,
    };
    await putLetterInDb(record);
    return record;
  },

  async deleteLetter(id: string): Promise<void> {
    await deleteLetterFromDb(id);
  },
};
