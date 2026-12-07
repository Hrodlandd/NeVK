import { api } from "./client";

export const getFriends = () => api.get("/api/friends");
export const getIncomingRequests = () => api.get("/api/friends/requests/incoming");
export const getOutgoingRequests = () => api.get("/api/friends/requests/outgoing");
export const sendFriendRequest = (userId) => api.post(`/api/friends/${userId}/requests`);
export const acceptFriendRequest = (requestId) => api.post(`/api/friends/requests/${requestId}/accept`);
export const rejectFriendRequest = (requestId) => api.delete(`/api/friends/requests/${requestId}`);
export const removeFriend = (userId) => api.delete(`/api/friends/${userId}`);
