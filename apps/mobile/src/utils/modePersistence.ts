import { storage } from '@/core/storage';
import type { UserActiveMode } from '@/types/user.types';

export const LAST_ACTIVE_MODE_KEY = 'wakeru_last_active_mode';

export function readPersistedActiveMode(): UserActiveMode | null {
  try {
    const raw = storage.getString(LAST_ACTIVE_MODE_KEY);
    if (raw === 'vendor' || raw === 'customer') return raw;
    return null;
  } catch {
    return null;
  }
}

export function writePersistedActiveMode(mode: UserActiveMode): void {
  try {
    storage.setString(LAST_ACTIVE_MODE_KEY, mode);
  } catch {
    // Non-fatal storage write issue
  }
}

export function clearPersistedActiveMode(): void {
  try {
    storage.delete(LAST_ACTIVE_MODE_KEY);
  } catch {
    // Non-fatal storage clear issue
  }
}
