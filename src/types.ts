export interface NotePage {
  id: string;
  title: string;
  content: string;
  createdAt: number;
  updatedAt: number;
  isPinned?: boolean;
}

export type ViewMode = 'split' | 'edit' | 'preview';
export type SortField = 'createdAt' | 'title';
export type SortOrder = 'asc' | 'desc';
export type ThemeMode = 'dark' | 'oled' | 'sepia';

export interface NoteStats {
  words: number;
  characters: number;
  lines: number;
  readingTimeMinutes: number;
}
