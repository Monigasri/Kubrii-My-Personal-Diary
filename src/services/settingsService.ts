import { getSettingsFromDb, putSettingsInDb } from '../db/settingsDb';
import type { KubriiSettings } from '../types/settings';

export const DEFAULT_SETTINGS: KubriiSettings = {
  id: 'app-settings',
  theme: 'rich-lavender',
  fontSize: 'medium',
  density: 'spacious',
  paperGrain: true,
  updatedAt: '',
};

export function applySettingsToDocument(settings: KubriiSettings): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.setAttribute('data-theme', settings.theme);
  root.setAttribute('data-font-size', settings.fontSize);
  root.setAttribute('data-density', settings.density);
  root.setAttribute('data-paper-grain', settings.paperGrain ? 'on' : 'off');
}

export const settingsService = {
  async getSettings(): Promise<KubriiSettings> {
    const stored = await getSettingsFromDb();
    return stored ?? { ...DEFAULT_SETTINGS };
  },

  async saveSettings(
    partial: Omit<KubriiSettings, 'id' | 'updatedAt'>
  ): Promise<KubriiSettings> {
    const record: KubriiSettings = {
      id: 'app-settings',
      theme: partial.theme,
      fontSize: partial.fontSize,
      density: partial.density,
      paperGrain: partial.paperGrain,
      updatedAt: new Date().toISOString(),
    };
    await putSettingsInDb(record);
    applySettingsToDocument(record);
    return record;
  },
};
