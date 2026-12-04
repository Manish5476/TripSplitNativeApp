import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from './queryKeys';
import { communityApi } from '../services/api/community.api';
import { storage } from '../core/storage';
import { useRegionStore } from '../stores/region.store';
import { tripRepository } from '../repositories/trip.repository';
import { expenseRepository } from '../repositories/expense.repository';
import { getLocalDatabase } from '../db';
import type {
  BlueprintVisibility,
  CloneBlueprintInput,
  CloneBlueprintResponse,
  CommunityBlueprint,
  CommunityFeedFilters,
  PublishBlueprintInput,
} from '../types/community.types';

const MMKV_COMMUNITY_FEED_PREFIX = 'wakeru_community_feed_';
const MMKV_COMMUNITY_DETAIL_PREFIX = 'wakeru_community_detail_';

function readCachedJson<T>(key: string): T | undefined {
  try {
    const raw = storage.getString(key);
    if (!raw) return undefined;
    return JSON.parse(raw) as T;
  } catch {
    return undefined;
  }
}

function writeCachedJson(key: string, value: unknown): void {
  try {
    storage.setString(key, JSON.stringify(value));
  } catch {
    // Non-fatal MMKV cache miss
  }
}

/**
 * Safeguard 3: Persists server-cloned Trip, TravelPlan, and Planned Expenses into local SQLite
 * with `syncStatus: 'SYNCED'` so background sync never re-uploads duplicate records.
 */
export async function hydrateClonedTripOffline(
  result: CloneBlueprintResponse,
): Promise<void> {
  const tripId = String(
    result?.trip?._id || (result?.trip as any)?.id || '',
  ).trim();
  if (!tripId) return;

  const normalizedTrip = {
    ...result.trip,
    _id: tripId,
    members: Array.isArray(result.trip.members) ? result.trip.members : [],
    stops: Array.isArray(result.trip.stops) ? result.trip.stops : [],
  };

  await tripRepository
    .reconcileServerTrips([normalizedTrip], { force: true })
    .catch(() => {});

  if (Array.isArray(result.expenses) && result.expenses.length > 0) {
    const normalizedExpenses = result.expenses.map((exp: any, idx: number) => ({
      ...exp,
      _id: String(exp?._id || exp?.id || `cloned_exp_${tripId}_${idx}`),
      tripId: String(exp?.tripId || tripId),
      stopId: String(
        exp?.stopId || normalizedTrip.stops?.[0]?._id || `stop_${tripId}`,
      ),
      splits: Array.isArray(exp?.splits) ? exp.splits : [],
    }));
    await expenseRepository
      .reconcileServerExpenses(tripId, normalizedExpenses)
      .catch(() => {});
  }

  if (result.travelPlan) {
    await getLocalDatabase()
      .setSyncMetadata(
        `plan_${tripId}`,
        JSON.stringify({ ...result.travelPlan, tripId }),
      )
      .catch(() => {});
  }
}

export function useCommunityBlueprints(filters?: CommunityFeedFilters) {
  const regionCode = useRegionStore(s => s.regionCode) || 'IN';
  const cacheKey = `${MMKV_COMMUNITY_FEED_PREFIX}${regionCode}_${JSON.stringify(filters || {})}`;
  const cached = readCachedJson<{
    blueprints: CommunityBlueprint[];
    pagination: any;
  }>(cacheKey);

  return useQuery({
    queryKey: [...queryKeys.community.list(filters), regionCode],
    queryFn: async () => {
      try {
        const response = await communityApi.getFeed(filters);
        const payload = response.data || { blueprints: [], pagination: {} };
        writeCachedJson(cacheKey, payload);
        return payload;
      } catch (err) {
        if (cached) return cached;
        throw err;
      }
    },
    placeholderData: cached,
    staleTime: 2 * 60 * 1000,
  });
}

export function useMyCommunityBlueprints() {
  return useQuery({
    queryKey: queryKeys.community.mine,
    queryFn: async () => {
      const response = await communityApi.getMine();
      return response.data?.blueprints || [];
    },
    staleTime: 60 * 1000,
  });
}

export function useBlueprintDetail(slug?: string) {
  const normalizedSlug = String(slug || '')
    .trim()
    .toLowerCase();
  const cacheKey = `${MMKV_COMMUNITY_DETAIL_PREFIX}${normalizedSlug}`;
  const cached = normalizedSlug
    ? readCachedJson<CommunityBlueprint>(cacheKey)
    : undefined;

  return useQuery({
    queryKey: queryKeys.community.detail(normalizedSlug),
    queryFn: async () => {
      try {
        const response = await communityApi.getBySlug(normalizedSlug);
        const bp = response.data?.blueprint;
        if (bp) {
          writeCachedJson(cacheKey, bp);
        }
        return bp;
      } catch (err) {
        if (cached) return cached;
        throw err;
      }
    },
    enabled: Boolean(normalizedSlug),
    placeholderData: cached,
    staleTime: 60 * 1000,
  });
}

export function usePublishTripBlueprint(tripId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: PublishBlueprintInput) => {
      const response = await communityApi.publishFromTrip(tripId, input);
      return response.data?.blueprint;
    },
    onSuccess: bp => {
      if (bp?.slug) {
        writeCachedJson(`${MMKV_COMMUNITY_DETAIL_PREFIX}${bp.slug}`, bp);
        queryClient.setQueryData(queryKeys.community.detail(bp.slug), bp);
      }
      queryClient.invalidateQueries({ queryKey: queryKeys.community.all });
    },
  });
}

export function useCloneBlueprint(slug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: CloneBlueprintInput) => {
      const response = await communityApi.cloneBlueprint(slug, input);
      const data = response.data as CloneBlueprintResponse;
      await hydrateClonedTripOffline(data);
      return data;
    },
    onSuccess: data => {
      if (data?.trip?._id) {
        queryClient.setQueryData(
          queryKeys.trips.detail(data.trip._id),
          data.trip,
        );
        if (data.travelPlan) {
          queryClient.setQueryData(
            [...queryKeys.trips.detail(data.trip._id), 'plan'],
            data.travelPlan,
          );
        }
      }
      queryClient.invalidateQueries({ queryKey: queryKeys.trips.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.trips.latest });
      queryClient.invalidateQueries({ queryKey: queryKeys.expenses.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.community.all });
    },
  });
}

export function useUpdateBlueprintVisibility(slug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (visibility: BlueprintVisibility) => {
      const response = await communityApi.updateVisibility(slug, visibility);
      return response.data?.blueprint;
    },
    onSuccess: bp => {
      if (bp) {
        queryClient.setQueryData(queryKeys.community.detail(slug), bp);
      }
      queryClient.invalidateQueries({ queryKey: queryKeys.community.all });
    },
  });
}

export function useDeleteBlueprint(slug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      await communityApi.deleteBlueprint(slug);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.community.all });
    },
  });
}
