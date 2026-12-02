import apiClient, { ApiResponse } from './client';

export interface PlatformFlags {
  adsEnabled: boolean;
  marketplaceEnabled: boolean;
  updatedAt?: string;
}

export const configApi = {
  getPlatformFlags: async (): Promise<ApiResponse<PlatformFlags>> => {
    return apiClient.get('/config/flags');
  },

  adminGetPlatformFlags: async (): Promise<ApiResponse<PlatformFlags>> => {
    return apiClient.get('/admin/flags');
  },

  adminUpdatePlatformFlags: async (updates: {
    adsEnabled?: boolean;
    marketplaceEnabled?: boolean;
  }): Promise<ApiResponse<PlatformFlags>> => {
    return apiClient.patch('/admin/flags', updates);
  },
};
