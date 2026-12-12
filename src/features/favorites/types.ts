export type Place = {
  id: string;
  name: string;
  destination: string;
  category: string;
  hours: string;
  address?: string | null;
  description?: string | null;
  estimatedPrice?: number;
  rating?: number;
  reviewCount?: number;
};

export type Favorite = {
  placeId: string;
  lastKnownName: string;
  savedOrder: number;
};

export interface FavoritesRepository {
  list(): Promise<Favorite[]>;
  save(placeId: string, displayName: string): Promise<void>;
  remove(placeId: string): Promise<void>;
  refreshSavedName(placeId: string, displayName: string): Promise<void>;
}
