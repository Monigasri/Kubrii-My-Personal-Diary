import {
  deleteSpecialDateFromDb,
  getAllSpecialDatesFromDb,
  putSpecialDateInDb,
} from '../db/specialDatesDb';
import type {
  SpecialDateInput,
  SpecialDateRecord,
} from '../types/specialDate';
import { createRecordId, getTodayDate } from '../utils/media';

function sortDatesAsc(items: SpecialDateRecord[]): SpecialDateRecord[] {
  return [...items].sort((a, b) => {
    if (a.date !== b.date) {
      return a.date.localeCompare(b.date);
    }
    return a.name.localeCompare(b.name);
  });
}

export const specialDateService = {
  async listDates(): Promise<SpecialDateRecord[]> {
    const items = await getAllSpecialDatesFromDb();
    return sortDatesAsc(items);
  },

  async saveDate(input: SpecialDateInput): Promise<SpecialDateRecord> {
    const now = new Date().toISOString();
    const record: SpecialDateRecord = {
      id: input.id ?? createRecordId('evt'),
      name: input.name.trim(),
      date: input.date || getTodayDate(),
      description: input.description.trim(),
      category: input.category.trim() || 'Personal Milestone',
      createdAt: input.createdAt ?? now,
      updatedAt: now,
    };
    await putSpecialDateInDb(record);
    return record;
  },

  async deleteDate(id: string): Promise<void> {
    await deleteSpecialDateFromDb(id);
  },

  getUpcomingEvents(
    events: SpecialDateRecord[],
    fromIsoDate = getTodayDate()
  ): SpecialDateRecord[] {
    return sortDatesAsc(events.filter((ev) => ev.date >= fromIsoDate));
  },
};
