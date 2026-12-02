import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { MMKVStorage } from '../core/storage/MMKVStorage';
import { configApi, PlatformFlags } from '../services/api/config.api';
import { showToast } from '../utils/toast';

export const PLATFORM_FLAGS_QUERY_KEY = ['platform', 'flags'];
const STORAGE_KEY = 'wakeru_platform_flags_v1';

const DEFAULT_FLAGS: PlatformFlags = {
  adsEnabled: false,
  marketplaceEnabled: false,
};

/**
 * Synchronous reader backed by MMKV for non-hook guards (e.g. adEligibilityService).
 */
export function getCachedPlatformFlags(): PlatformFlags {
  const stored = MMKVStorage.getObject<PlatformFlags>(STORAGE_KEY);
  if (stored && typeof stored.adsEnabled === 'boolean') {
    return {
      adsEnabled: stored.adsEnabled,
      marketplaceEnabled: Boolean(stored.marketplaceEnabled),
      updatedAt: stored.updatedAt,
    };
  }
  return DEFAULT_FLAGS;
}

export function setCachedPlatformFlags(flags: PlatformFlags): void {
  MMKVStorage.setObject<PlatformFlags>(STORAGE_KEY, {
    adsEnabled: Boolean(flags.adsEnabled),
    marketplaceEnabled: Boolean(flags.marketplaceEnabled),
    updatedAt: flags.updatedAt,
  });
}

/**
 * Fetches live admin-controlled runtime flags (`adsEnabled`, `marketplaceEnabled`)
 * with MMKV offline cache fallback defaulting safely to Core TripSplit mode.
 */
export function usePlatformFlags() {
  const { data, isLoading, refetch } = useQuery({
    queryKey: PLATFORM_FLAGS_QUERY_KEY,
    queryFn: async () => {
      try {
        const res = await configApi.getPlatformFlags();
        const flags = res?.data;
        if (flags) {
          setCachedPlatformFlags(flags);
          return flags;
        }
      } catch {
        // Offline or server unreachable — keep cached/safe Core defaults
      }
      return getCachedPlatformFlags();
    },
    initialData: getCachedPlatformFlags,
    staleTime: 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });

  const flags = data ?? DEFAULT_FLAGS;

  return {
    flags,
    adsEnabled: Boolean(flags.adsEnabled),
    marketplaceEnabled: Boolean(flags.marketplaceEnabled),
    isLoading,
    refetch,
  };
}

/**
 * Admin mutation hook to toggle ads or marketplace visibility live across clients.
 */
export function useAdminUpdatePlatformFlags() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (updates: {
      adsEnabled?: boolean;
      marketplaceEnabled?: boolean;
    }) => {
      const res = await configApi.adminUpdatePlatformFlags(updates);
      return res.data;
    },
    onSuccess: updated => {
      if (updated) {
        setCachedPlatformFlags(updated);
        queryClient.setQueryData(PLATFORM_FLAGS_QUERY_KEY, updated);
      }
      queryClient.invalidateQueries({ queryKey: PLATFORM_FLAGS_QUERY_KEY });
      showToast.success('Platform Flags Updated', 'Live app controls saved.');
    },
    onError: (err: any) => {
      showToast.error(
        'Update Failed',
        err?.message || 'Could not update platform flags.',
      );
    },
  });
}
