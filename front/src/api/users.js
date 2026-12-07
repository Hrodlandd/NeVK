import { api } from "./client";

export const getMe = () => api.get("/api/users/me");
export const getUser = (id) => api.get(`/api/users/${id}`);
export const updateMe = (data) => api.patch("/api/users/me", data);
export const uploadAvatar = (file) => {
  const form = new FormData();
  form.append("image", file);
  return api.post("/api/users/me/avatar", form);
};
export const searchUsers = (query) => api.get("/api/users/search", { params: { q: query } });
