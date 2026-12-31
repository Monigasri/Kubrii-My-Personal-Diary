import { getAboutProfileFromDb, putAboutProfileInDb } from '../db/aboutDb';
import type { AboutProfile } from '../types/about';

export function createEmptyAboutProfile(): AboutProfile {
  return {
    id: 'owner-profile',
    name: '',
    subtitle: '',
    intro: '',
    biography: '',
    photo: undefined,
    infoFields: [],
    updatedAt: '',
  };
}

export const aboutService = {
  async getProfile(): Promise<AboutProfile> {
    const stored = await getAboutProfileFromDb();
    return stored ?? createEmptyAboutProfile();
  },

  async saveProfile(
    profile: Omit<AboutProfile, 'id' | 'updatedAt'>
  ): Promise<AboutProfile> {
    const record: AboutProfile = {
      id: 'owner-profile',
      name: profile.name.trim(),
      subtitle: profile.subtitle.trim(),
      intro: profile.intro.trim(),
      biography: profile.biography.trim(),
      photo: profile.photo,
      infoFields: profile.infoFields
        .map((field) => ({
          id: field.id,
          label: field.label.trim(),
          value: field.value.trim(),
        }))
        .filter((field) => field.label !== '' || field.value !== ''),
      updatedAt: new Date().toISOString(),
    };
    await putAboutProfileInDb(record);
    return record;
  },
};
