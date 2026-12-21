import axios from "axios";

const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export const TOKEN_STORAGE_KEY = "campus_market_token";

const api = axios.create({
  baseURL: apiUrl.replace(/\/+$/, ""),
  headers: { "Content-Type": "application/json" },
  timeout: 10000,
});

export function resolveImageUrl(image) {
  if (typeof image !== "string" || !image.startsWith("/uploads/")) return image;
  const apiOrigin = new URL(api.defaults.baseURL, window.location.origin).origin;
  return new URL(image, apiOrigin).toString();
}

api.interceptors.request.use((request) => {
  const token = window.localStorage.getItem(TOKEN_STORAGE_KEY);

  if (token) {
    request.headers.Authorization = `Bearer ${token}`;
  }

  return request;
});

export default api;
