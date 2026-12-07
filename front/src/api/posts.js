import { api } from "./client";

export const getFeed = () => api.get("/api/posts");
export const getUserPosts = (userId) => api.get(`/api/users/${userId}/posts`);
export const createPost = ({ content, image }) => {
  const form = new FormData();
  if (content?.trim()) form.append("content", content.trim());
  if (image) form.append("image", image);
  return api.post("/api/posts", form);
};
export const deletePost = (id) => api.delete(`/api/posts/${id}`);
export const likePost = (id) => api.put(`/api/posts/${id}/like`);
export const unlikePost = (id) => api.delete(`/api/posts/${id}/like`);
export const getComments = (postId) => api.get(`/api/posts/${postId}/comments`);
export const addComment = (postId, content) => api.post(`/api/posts/${postId}/comments`, { content });
export const deleteComment = (commentId) => api.delete(`/api/comments/${commentId}`);
