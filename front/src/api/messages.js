import { api } from "./client";

export const getConversations = () => api.get("/api/messages");
export const getConversation = (userId) => api.get(`/api/messages/${userId}`);
export const sendMessage = (userId, content) => api.post(`/api/messages/${userId}`, { content });
