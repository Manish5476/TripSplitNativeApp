import { create } from 'zustand';
import { MMKVStorage } from '../core/storage/MMKVStorage';

const WISHLIST_STORAGE_KEY = 'wakeru_wishlist_ids_v1';

function loadInitialWishlist(): string[] {
  try {
    const saved = MMKVStorage.getObject<string[]>(WISHLIST_STORAGE_KEY);
    return Array.isArray(saved)
      ? saved.filter(id => typeof id === 'string')
      : [];
  } catch {
    return [];
  }
}

interface WishlistState {
  favoriteIds: string[];
  toggleFavorite: (id: string) => boolean;
  isFavorite: (id: string) => boolean;
}

export const useWishlistStore = create<WishlistState>((set, get) => ({
  favoriteIds: loadInitialWishlist(),
  toggleFavorite: id => {
    const current = get().favoriteIds;
    const exists = current.includes(id);
    const next = exists ? current.filter(x => x !== id) : [...current, id];
    try {
      MMKVStorage.setObject(WISHLIST_STORAGE_KEY, next);
    } catch {
      // Ignore storage failures in test environments
    }
    set({ favoriteIds: next });
    return !exists;
  },
  isFavorite: id => get().favoriteIds.includes(id),
}));
