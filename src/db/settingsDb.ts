import type { KubriiSettings } from '../types/settings';
import { runStoreTransaction, STORE_NAMES } from './indexedDb';

const SETTINGS_ID = 'app-settings';

export async function getSettingsFromDb(): Promise<KubriiSettings | undefined> {
  return runStoreTransaction<KubriiSettings | undefined>(
    STORE_NAMES.SETTINGS,
    'readonly',
    (store) => store.get(SETTINGS_ID)
  );
}

export async function putSettingsInDb(
  settings: KubriiSettings
): Promise<KubriiSettings> {
  await runStoreTransaction<IDBValidKey>(
    STORE_NAMES.SETTINGS,
    'readwrite',
    (store) => store.put(settings)
  );
  return settings;
}
