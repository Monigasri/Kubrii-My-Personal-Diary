import {
  deleteEntryFromDb,
  getAllEntriesFromDb,
  getEntryByIdFromDb,
  putEntryInDb,
} from '../db/diaryDb';
import type {
  DiaryAttachment,
  DiaryEntry,
  DiaryEntryInput,
  DiaryFilter,
} from '../types/diary';

const MAX_IMAGE_SIZE_BYTES = 8 * 1024 * 1024; // 8 MB per image

const ALLOWED_TAGS = new Set([
  'P',
  'DIV',
  'BR',
  'H1',
  'H2',
  'H3',
  'STRONG',
  'B',
  'EM',
  'I',
  'U',
  'UL',
  'OL',
  'LI',
  'BLOCKQUOTE',
  'SPAN',
  'FONT',
]);

const ALLOWED_ALIGNMENTS = new Set(['left', 'center', 'right', 'justify']);

function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `entry-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

/** Return local YYYY-MM-DD for default date input */
export function getTodayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Format YYYY-MM-DD into a refined readable date */
export function formatDisplayDate(isoDate: string): string {
  if (!isoDate) return 'No date';
  const [year, month, day] = isoDate.split('-').map(Number);
  if (!year || !month || !day) return isoDate;
  const parsed = new Date(year, month - 1, day);
  return parsed.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

/** Format ISO timestamp for updated-at hints */
export function formatTimestamp(isoTimestamp: string): string {
  const parsed = new Date(isoTimestamp);
  if (Number.isNaN(parsed.getTime())) return '';
  return parsed.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

/** Format file size cleanly */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Allowlist sanitizer for rich-text HTML stored & rendered in the reader */
export function sanitizeRichTextHtml(rawHtml: string): string {
  if (!rawHtml || typeof DOMParser === 'undefined') return '';

  const parser = new DOMParser();
  const doc = parser.parseFromString(rawHtml, 'text/html');

  const cleanNode = (node: Node): void => {
    const children = Array.from(node.childNodes);
    for (const child of children) {
      if (child.nodeType === Node.COMMENT_NODE) {
        node.removeChild(child);
        continue;
      }

      if (child.nodeType !== Node.ELEMENT_NODE) {
        continue;
      }

      const el = child as HTMLElement;
      const tag = el.tagName.toUpperCase();

      if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'IFRAME' || tag === 'OBJECT' || tag === 'EMBED') {
        node.removeChild(el);
        continue;
      }

      if (!ALLOWED_TAGS.has(tag)) {
        // Unwrap unknown tags while preserving their inner content
        cleanNode(el);
        while (el.firstChild) {
          node.insertBefore(el.firstChild, el);
        }
        node.removeChild(el);
        continue;
      }

      // Preserve only safe text-align styles and legacy align attribute
      let safeAlign: string | null = null;
      const styleAlign = el.style?.textAlign?.toLowerCase();
      const attrAlign = el.getAttribute('align')?.toLowerCase();
      if (styleAlign && ALLOWED_ALIGNMENTS.has(styleAlign)) {
        safeAlign = styleAlign;
      } else if (attrAlign && ALLOWED_ALIGNMENTS.has(attrAlign)) {
        safeAlign = attrAlign;
      }

      // Remove all attributes first
      for (const attr of Array.from(el.attributes)) {
        el.removeAttribute(attr.name);
      }

      if (safeAlign) {
        el.style.textAlign = safeAlign;
      }

      cleanNode(el);
    }
  };

  cleanNode(doc.body);
  return doc.body.innerHTML.trim();
}

/** Extract clean searchable plain text from rich-text HTML */
export function extractPlainText(html: string): string {
  if (!html || typeof DOMParser === 'undefined') return '';
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  const text = doc.body.textContent ?? '';
  return text.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
}

/** Compute word count from plain text */
export function getWordCount(text: string): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).length;
}

/** Convert an image File into a DiaryAttachment ready for IndexedDB */
export function readImageFileAsAttachment(file: File): Promise<DiaryAttachment> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error(`"${file.name}" is not a supported image file.`));
      return;
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      reject(
        new Error(
          `"${file.name}" exceeds the 8 MB image attachment limit.`
        )
      );
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        reject(new Error(`Unable to read "${file.name}".`));
        return;
      }
      resolve({
        id: createId(),
        name: file.name,
        mimeType: file.type,
        size: file.size,
        dataUrl: reader.result,
        createdAt: new Date().toISOString(),
      });
    };
    reader.onerror = () => {
      reject(new Error(`Failed to read "${file.name}".`));
    };
    reader.readAsDataURL(file);
  });
}

function sortEntries(entries: DiaryEntry[]): DiaryEntry[] {
  return [...entries].sort((a, b) => {
    if (a.date !== b.date) {
      return b.date.localeCompare(a.date);
    }
    return b.updatedAt.localeCompare(a.updatedAt);
  });
}

export const diaryService = {
  async listEntries(): Promise<DiaryEntry[]> {
    const entries = await getAllEntriesFromDb();
    return sortEntries(entries);
  },

  async getEntry(id: string): Promise<DiaryEntry | null> {
    const entry = await getEntryByIdFromDb(id);
    return entry ?? null;
  },

  async saveEntry(input: DiaryEntryInput): Promise<DiaryEntry> {
    const now = new Date().toISOString();
    const cleanHtml = sanitizeRichTextHtml(input.contentHtml);
    const plainText = extractPlainText(cleanHtml);

    const entry: DiaryEntry = {
      id: input.id ?? createId(),
      title: input.title.trim(),
      date: input.date || getTodayIsoDate(),
      category: input.category.trim() || 'Reflections',
      contentHtml: cleanHtml,
      contentText: plainText,
      attachments: input.attachments ?? [],
      status: input.status,
      createdAt: input.createdAt ?? now,
      updatedAt: now,
    };

    await putEntryInDb(entry);
    return entry;
  },

  async deleteEntry(id: string): Promise<void> {
    await deleteEntryFromDb(id);
    const { collectionService } = await import('./collectionService');
    await collectionService.removeItemFromAllCollections('diary', id);
  },

  filterEntries(entries: DiaryEntry[], filter: DiaryFilter): DiaryEntry[] {
    const normalizedQuery = filter.query.trim().toLowerCase();

    return sortEntries(
      entries.filter((entry) => {
        if (filter.status !== 'all' && entry.status !== filter.status) {
          return false;
        }
        if (filter.category !== 'all' && entry.category !== filter.category) {
          return false;
        }
        if (filter.date && entry.date !== filter.date) {
          return false;
        }
        if (normalizedQuery) {
          const inTitle = entry.title.toLowerCase().includes(normalizedQuery);
          const inContent = entry.contentText.toLowerCase().includes(normalizedQuery);
          if (!inTitle && !inContent) {
            return false;
          }
        }
        return true;
      })
    );
  },
};
