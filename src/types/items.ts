export interface ItemSummary {
  id: string;
  title: string;
  description: string | null;
  content: string | null;
  url: string | null;
  fileName: string | null;
  fileSize: number | null;
  language: string | null;
  isFavorite: boolean;
  isPinned: boolean;
  typeName: string;
  tags: string[];
  // ISO 8601
  updatedAt: string;
}

export interface ItemStats {
  total: number;
  favorites: number;
}

export interface SidebarItemType {
  id: string;
  name: string;
  slug: string;
  pro: boolean;
  itemCount: number;
}
