export type Place = {
  id: string;
  name: string;
  destination: string;
  category: string;
  hours: string;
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
