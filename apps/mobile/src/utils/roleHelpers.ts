import { CanonicalUserRole, IUser, UserActiveMode } from '../types/user.types';

/**
 * Resolves normalized application roles for a user while preserving dual roles.
 */
export function getUserRoles(
  user?: Partial<IUser> | null,
): CanonicalUserRole[] {
  const roleSet = new Set<CanonicalUserRole>(['customer']);
  const candidates = [
    user?.role,
    ...(Array.isArray(user?.roles) ? user.roles : []),
  ];
  for (const r of candidates) {
    const norm = String(r || '')
      .toLowerCase()
      .trim();
    if (norm === 'vendor' || norm === 'business') {
      roleSet.add('vendor');
    } else if (norm === 'admin' || norm === 'superadmin') {
      roleSet.add('admin');
    }
  }
  return Array.from(roleSet);
}

/**
 * Resolves the user's active workspace mode ('customer' | 'vendor').
 */
export function getUserActiveMode(
  user?: Partial<IUser> | null,
): UserActiveMode {
  const roles = getUserRoles(user);
  return user?.activeMode === 'vendor' && roles.includes('vendor')
    ? 'vendor'
    : 'customer';
}

/**
 * Returns true if the user holds an admin or superadmin role.
 */
export function isAdminUser(user?: Partial<IUser> | null): boolean {
  const roles = getUserRoles(user);
  return (
    roles.includes('admin') ||
    user?.role === 'admin' ||
    user?.role === 'superadmin'
  );
}

/**
 * Resolves the startup mode combining persisted local choice with server user state.
 * Never activates Business Mode unless the user holds the vendor role.
 */
export function resolveStartupActiveMode(
  user?: Partial<IUser> | null,
  persistedMode?: UserActiveMode | null,
): UserActiveMode {
  const roles = getUserRoles(user);
  if (!roles.includes('vendor')) return 'customer';
  if (user?.activeMode === 'vendor' || user?.activeMode === 'customer') {
    return persistedMode &&
      (persistedMode === 'vendor' || persistedMode === 'customer')
      ? persistedMode
      : user.activeMode;
  }
  return persistedMode === 'vendor' ? 'vendor' : 'customer';
}

export function resolveModeHomeRoute(mode: UserActiveMode): string {
  return mode === 'vendor'
    ? '/(app)/(business-tabs)/home'
    : '/(app)/(tabs)/dashboard';
}

export const MODE_FLIP_DURATION_MS = 400;
export const MODE_FLIP_HALF_MS = MODE_FLIP_DURATION_MS / 2;
