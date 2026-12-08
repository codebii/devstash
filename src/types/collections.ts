export interface CollectionTypeCount {
  typeName: string;
  count: number;
}

export interface CollectionSummary {
  id: string;
  name: string;
  description: string | null;
  isFavorite: boolean;
  itemCount: number;
  // Most-used type first
  typeCounts: CollectionTypeCount[];
}

export interface CollectionStats {
  total: number;
  favorites: number;
}

export interface SidebarCollection {
  id: string;
  name: string;
  // The collection's most-used item type; null when empty
  typeName: string | null;
}
