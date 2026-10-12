import apiClient, { ApiResponse } from './client';

export const friendsApi = {
  sendRequest: (toUserId: string, message?: string) => {
    if (!toUserId || toUserId === 'undefined')
      throw new Error('toUserId is required');
    return apiClient.post('/friends/request', { toUserId, message });
  },

  acceptRequest: (requestId: string) => {
    if (!requestId || requestId === 'undefined')
      throw new Error('requestId is required');
    return apiClient.post(`/friends/request/${requestId}/accept`);
  },

  declineRequest: (requestId: string) => {
    if (!requestId || requestId === 'undefined')
      throw new Error('requestId is required');
    return apiClient.post(`/friends/request/${requestId}/decline`);
  },

  removeFriend: (friendUserId: string) => {
    if (!friendUserId || friendUserId === 'undefined')
      throw new Error('friendUserId is required');
    return apiClient.delete(`/friends/${friendUserId}`);
  },

  getFriends: (search?: string) =>
    apiClient.get('/friends', { params: { search } }),

  getPendingRequests: () => apiClient.get('/friends/requests'),

  searchUsers: (query: string) =>
    apiClient.get('/friends/search', { params: { query } }),

  getSuggestions: () => apiClient.get('/friends/suggestions'),

  checkFriendship: (friendUserId: string) => {
    if (!friendUserId || friendUserId === 'undefined')
      throw new Error('friendUserId is required');
    return apiClient.get(`/friends/check/${friendUserId}`);
  },

  getFriendDetails: (friendUserId: string) => {
    if (!friendUserId || friendUserId === 'undefined')
      throw new Error('friendUserId is required');
    return apiClient.get(`/friends/${friendUserId}/details`);
  },

  blockFriend: (friendUserId: string) => {
    if (!friendUserId || friendUserId === 'undefined')
      throw new Error('friendUserId is required');
    return apiClient.post(`/friends/${friendUserId}/block`);
  },

  muteFriend: (friendUserId: string) => {
    if (!friendUserId || friendUserId === 'undefined')
      throw new Error('friendUserId is required');
    return apiClient.post(`/friends/${friendUserId}/mute`);
  },

  sendTripInvite: (data: {
    friendUserId: string;
    tripId: string;
    message?: string;
  }) => {
    if (!data?.friendUserId || data.friendUserId === 'undefined')
      throw new Error('friendUserId is required');
    if (!data?.tripId || data.tripId === 'undefined')
      throw new Error('tripId is required');
    return apiClient.post('/friends/trip-invite', data);
  },

  respondToTripInvite: (data: {
    inviteId: string;
    status: 'going' | 'interested' | 'maybe' | 'declined';
  }) => {
    if (!data?.inviteId || data.inviteId === 'undefined')
      throw new Error('inviteId is required');
    return apiClient.post('/friends/trip-invite/respond', data);
  },

  getMyTripInvites: () => apiClient.get('/friends/trip-invites'),
};
