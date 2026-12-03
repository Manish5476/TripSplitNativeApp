import apiClient from '../client';
import {
  MasterCategory,
  MasterItem,
  MasterDestination,
  MasterBootstrapPayload,
  DiscoverFiltersPayload,
  MasterCountry,
  MasterState,
  MasterCity,
  MasterFxRates,
  ServiceBlueprint,
} from '../../../types/local.types';

export const localMasterApi = {
  getBootstrap: (region?: string, etag?: string) =>
    apiClient.getRaw<{
      success: boolean;
      version?: string;
      data: MasterBootstrapPayload;
    }>('/master/bootstrap', {
      params: region ? { region } : undefined,
      headers: etag ? { 'If-None-Match': etag } : undefined,
      validateStatus: status =>
        (status >= 200 && status < 300) || status === 304,
    }),

  getDiscoverFilters: (region?: string) =>
    apiClient.get<{ success: boolean; data: DiscoverFiltersPayload }>(
      '/master/discover-filters',
      {
        params: region ? { region } : undefined,
      },
    ),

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

  getPriceUnits: (serviceType?: string, category?: string) =>
    apiClient.get<{ success: boolean; data: MasterItem[] }>('/master/units', {
      params: { serviceType, category },
    }),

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

  getGeoCountries: () =>
    apiClient.get<{ success: boolean; data: MasterCountry[] }>(
      '/master/geo/countries',
    ),

  getGeoStates: (iso2: string) =>
    apiClient.get<{ success: boolean; data: MasterState[] }>(
      `/master/geo/countries/${encodeURIComponent(iso2)}/states`,
    ),

  getGeoCities: (iso2: string, stateCode: string) =>
    apiClient.get<{ success: boolean; data: MasterCity[] }>(
      `/master/geo/countries/${encodeURIComponent(iso2)}/states/${encodeURIComponent(stateCode)}/cities`,
    ),

  getFxRates: (base = 'INR', symbols?: string[]) =>
    apiClient.get<{ success: boolean; data: MasterFxRates }>(
      '/master/fx-rates',
      {
        params: {
          base,
          ...(symbols && symbols.length > 0
            ? { symbols: symbols.join(',') }
            : {}),
        },
      },
    ),
};

export const localServicesApi = {
  getServiceTypes: (category: string) =>
    apiClient.get<{ success: boolean; data: string[] }>('/services/types', {
      params: { category },
    }),
};
