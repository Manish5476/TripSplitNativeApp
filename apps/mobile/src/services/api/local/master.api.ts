import apiClient from '../client';
import {
  MasterCategory,
  MasterItem,
  MasterDestination,
  ServiceBlueprint,
} from '../../../types/local.types';

export const localMasterApi = {
  getCategories: () =>
    apiClient.get<{ success: boolean; data: MasterCategory[] }>(
      '/master/categories',
    ),

  getBusinessCategories: () =>
    apiClient.get<{ success: boolean; data: MasterItem[] }>(
      '/master/business-categories',
    ),

  getCategoryItems: (slug: string) =>
    apiClient.get<{ success: boolean; data: MasterItem[] }>(
      `/master/categories/${slug}/items`,
    ),

  getAmenities: (category?: string) =>
    apiClient.get<{ success: boolean; data: MasterItem[] }>(
      '/master/amenities',
      {
        params: { category },
      },
    ),

  getDestinations: () =>
    apiClient.get<{ success: boolean; data: MasterDestination[] }>(
      '/master/destinations',
    ),

  getBlueprints: () =>
    apiClient.get<{ success: boolean; data: ServiceBlueprint[] }>(
      '/master/blueprints',
    ),

  getBlueprintBySlug: (slug: string) =>
    apiClient.get<{ success: boolean; data: ServiceBlueprint }>(
      `/master/blueprints/${encodeURIComponent(slug)}`,
    ),
};

export const localServicesApi = {
  getServiceTypes: (category: string) =>
    apiClient.get<{ success: boolean; data: string[] }>('/services/types', {
      params: { category },
    }),
};
