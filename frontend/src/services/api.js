import axios from "axios";

export const TOKEN_STORAGE_KEY = "careerpilot_token";
export const USER_STORAGE_KEY = "careerpilot_user";

const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? "http://localhost:8001/api" : "/api");

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || "";
    const isAuthAttempt =
      url.includes("/auth/login") || url.includes("/auth/register");

    if (status === 401 && !isAuthAttempt) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      localStorage.removeItem(USER_STORAGE_KEY);
      window.dispatchEvent(new CustomEvent("careerpilot:unauthorized"));
    }

    return Promise.reject(error);
  }
);

export const extractApiError = (error) => {
  const detail = error.response?.data?.detail;

  if (typeof detail === "string" && detail.trim()) {
    return detail;
  }

  if (Array.isArray(detail) && detail.length > 0) {
    const first = detail[0];
    const field = Array.isArray(first?.loc)
      ? first.loc[first.loc.length - 1]
      : null;
    if (first?.msg) {
      return field ? `${field}: ${first.msg}` : first.msg;
    }
  }

  if (error.code === "ECONNABORTED") {
    return "Request timed out. Please try again.";
  }

  if (!error.response && error.message) {
    return "Unable to reach the CareerPilot AI server. Please ensure the backend is running.";
  }

  return error.message || "Unexpected error occurred.";
};

export default api;
