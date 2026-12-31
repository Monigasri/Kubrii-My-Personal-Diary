export type ThemeVariant = 'light-lavender' | 'rich-lavender' | 'deep-lavender';

export type FontSizeOption = 'small' | 'medium' | 'large';

export type LayoutDensity = 'spacious' | 'comfortable' | 'compact';

export interface KubriiSettings {
  id: 'app-settings';
  theme: ThemeVariant;
  fontSize: FontSizeOption;
  density: LayoutDensity;
  paperGrain: boolean;
  updatedAt: string;
}

export interface KubriiBackupPayload {
  app: 'kubrii';
  backupVersion: 1;
  exportedAt: string;
  data: {
    diaryEntries: unknown[];
    memories: unknown[];
    collections: unknown[];
    letters: unknown[];
    specialDates: unknown[];
    aboutProfile: unknown | null;
    settings: KubriiSettings | null;
  };
}

export interface BackupSummary {
  diaryCount: number;
  memoriesCount: number;
  collectionsCount: number;
  lettersCount: number;
  specialDatesCount: number;
  hasProfile: boolean;
  hasSettings: boolean;
  exportedAt: string;
}

export interface StorageInfo {
  supported: boolean;
  usageBytes?: number;
  quotaBytes?: number;
  counts: {
    diaryEntries: number;
    memories: number;
    collections: number;
    letters: number;
    specialDates: number;
  };
}
