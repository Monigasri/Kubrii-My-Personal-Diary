const DB_NAME = 'kubrii-journal-db';
const DB_VERSION = 4;

export const STORE_NAMES = {
  DIARY_ENTRIES: 'diary_entries',
  MEMORIES: 'memories',
  COLLECTIONS: 'collections',
  LETTERS: 'letters',
  SPECIAL_DATES: 'special_dates',
  ABOUT_PROFILE: 'about_profile',
  SETTINGS: 'settings',
} as const;

export type StoreName = (typeof STORE_NAMES)[keyof typeof STORE_NAMES];

let dbPromise: Promise<IDBDatabase> | null = null;

function ensureIndexedDbSupport(): IDBFactory {
  if (typeof window === 'undefined' || !window.indexedDB) {
    throw new Error(
      'IndexedDB is not supported in this browser. Local storage requires a modern browser with IndexedDB enabled.'
    );
  }
  return window.indexedDB;
}

export function openKubriiDatabase(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
    let factory: IDBFactory;
    try {
      factory = ensureIndexedDbSupport();
    } catch (error) {
      dbPromise = null;
      reject(error);
      return;
    }

    const request = factory.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;

      // Version 1 store: Diary entries (preserved safely across upgrade)
      if (!db.objectStoreNames.contains(STORE_NAMES.DIARY_ENTRIES)) {
        const diaryStore = db.createObjectStore(STORE_NAMES.DIARY_ENTRIES, {
          keyPath: 'id',
        });
        diaryStore.createIndex('date', 'date', { unique: false });
        diaryStore.createIndex('category', 'category', { unique: false });
        diaryStore.createIndex('status', 'status', { unique: false });
        diaryStore.createIndex('updatedAt', 'updatedAt', { unique: false });
      }

      // Version 2 store: Memories (metadata + photos)
      if (!db.objectStoreNames.contains(STORE_NAMES.MEMORIES)) {
        const memoriesStore = db.createObjectStore(STORE_NAMES.MEMORIES, {
          keyPath: 'id',
        });
        memoriesStore.createIndex('date', 'date', { unique: false });
        memoriesStore.createIndex('category', 'category', { unique: false });
        memoriesStore.createIndex('updatedAt', 'updatedAt', { unique: false });
      }

      // Version 2 store: Collections (metadata, cover & linked item refs)
      if (!db.objectStoreNames.contains(STORE_NAMES.COLLECTIONS)) {
        const collectionsStore = db.createObjectStore(STORE_NAMES.COLLECTIONS, {
          keyPath: 'id',
        });
        collectionsStore.createIndex('updatedAt', 'updatedAt', { unique: false });
      }

      // Version 3 store: Letters
      if (!db.objectStoreNames.contains(STORE_NAMES.LETTERS)) {
        const lettersStore = db.createObjectStore(STORE_NAMES.LETTERS, {
          keyPath: 'id',
        });
        lettersStore.createIndex('date', 'date', { unique: false });
        lettersStore.createIndex('status', 'status', { unique: false });
        lettersStore.createIndex('updatedAt', 'updatedAt', { unique: false });
      }

      // Version 3 store: Special Dates
      if (!db.objectStoreNames.contains(STORE_NAMES.SPECIAL_DATES)) {
        const datesStore = db.createObjectStore(STORE_NAMES.SPECIAL_DATES, {
          keyPath: 'id',
        });
        datesStore.createIndex('date', 'date', { unique: false });
        datesStore.createIndex('category', 'category', { unique: false });
        datesStore.createIndex('updatedAt', 'updatedAt', { unique: false });
      }

      // Version 3 store: About Profile
      if (!db.objectStoreNames.contains(STORE_NAMES.ABOUT_PROFILE)) {
        db.createObjectStore(STORE_NAMES.ABOUT_PROFILE, {
          keyPath: 'id',
        });
      }

      // Version 4 store: Settings
      if (!db.objectStoreNames.contains(STORE_NAMES.SETTINGS)) {
        db.createObjectStore(STORE_NAMES.SETTINGS, {
          keyPath: 'id',
        });
      }
    };

    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => {
        db.close();
        dbPromise = null;
      };
      resolve(db);
    };

    request.onerror = () => {
      dbPromise = null;
      reject(
        request.error ?? new Error('Unable to open the local Kubrii database.')
      );
    };

    request.onblocked = () => {
      dbPromise = null;
      reject(
        new Error(
          'Local database upgrade is blocked by another open tab. Please close other tabs and retry.'
        )
      );
    };
  });

  return dbPromise;
}

export function runStoreTransaction<T>(
  storeName: StoreName,
  mode: IDBTransactionMode,
  operation: (store: IDBObjectStore) => IDBRequest<T>
): Promise<T> {
  return openKubriiDatabase().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const tx = db.transaction(storeName, mode);
        const store = tx.objectStore(storeName);
        let req: IDBRequest<T>;

        try {
          req = operation(store);
        } catch (err) {
          reject(err);
          return;
        }

        req.onsuccess = () => {
          resolve(req.result);
        };

        req.onerror = () => {
          reject(req.error ?? new Error('Database operation failed.'));
        };

        tx.onabort = () => {
          reject(
            tx.error ??
              new Error(
                'Database transaction was aborted. Browser storage quota may be full.'
              )
          );
        };
      })
  );
}
