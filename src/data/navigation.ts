import {
  LayoutDashboard,
  BookOpen,
  Images,
  FolderHeart,
  Mail,
  CalendarHeart,
  UserRound,
  Settings,
  type LucideIcon,
} from 'lucide-react';

export type PageId =
  | 'dashboard'
  | 'diary'
  | 'memories'
  | 'collections'
  | 'letters'
  | 'special-dates'
  | 'about'
  | 'settings';

export interface NavItemConfig {
  id: PageId;
  label: string;
  section: 'journal' | 'personal';
  icon: LucideIcon;
  subtitle: string;
}

export const NAV_ITEMS: NavItemConfig[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    section: 'journal',
    icon: LayoutDashboard,
    subtitle: 'Your quiet overview',
  },
  {
    id: 'diary',
    label: 'My Diary',
    section: 'journal',
    icon: BookOpen,
    subtitle: 'Daily pages & reflections',
  },
  {
    id: 'memories',
    label: 'Memories',
    section: 'journal',
    icon: Images,
    subtitle: 'Scrapbook keepsakes',
  },
  {
    id: 'collections',
    label: 'Collections',
    section: 'journal',
    icon: FolderHeart,
    subtitle: 'Curated chapters',
  },
  {
    id: 'letters',
    label: 'Letters',
    section: 'journal',
    icon: Mail,
    subtitle: 'Notes on stationery',
  },
  {
    id: 'special-dates',
    label: 'Special Dates',
    section: 'journal',
    icon: CalendarHeart,
    subtitle: 'Calendar & moments',
  },
  {
    id: 'about',
    label: 'About',
    section: 'personal',
    icon: UserRound,
    subtitle: 'Profile placeholder',
  },
  {
    id: 'settings',
    label: 'Settings',
    section: 'personal',
    icon: Settings,
    subtitle: 'Appearance & preferences',
  },
];
