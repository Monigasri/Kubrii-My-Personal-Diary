import type { AboutProfile } from '../types/about';
import { runStoreTransaction, STORE_NAMES } from './indexedDb';

const OWNER_PROFILE_ID = 'owner-profile';

export async function getAboutProfileFromDb(): Promise<AboutProfile | undefined> {
  return runStoreTransaction<AboutProfile | undefined>(
    STORE_NAMES.ABOUT_PROFILE,
    'readonly',
    (store) => store.get(OWNER_PROFILE_ID)
  );
}

export async function putAboutProfileInDb(
  profile: AboutProfile
): Promise<AboutProfile> {
  await runStoreTransaction<IDBValidKey>(
    STORE_NAMES.ABOUT_PROFILE,
    'readwrite',
    (store) => store.put(profile)
  );
  return profile;
}
