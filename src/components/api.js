import axios from "axios";
import { CSRF_STORAGE_KEY } from "./constants";

const api = axios.create({
  // Override per environment via REACT_APP_API_URL, or default to the deployed API.
  baseURL:
    process.env.REACT_APP_API_URL || "https://e-commerce-u1yp.onrender.com",
  timeout: 20000,
  withCredentials: true,
});

api.defaults.headers.common["Accept"] = "application/json";

// ---- CSRF token helpers (stored in localStorage, sent back as a header) ----
export const saveCsrfToken = (token) => {
  if (token) localStorage.setItem(CSRF_STORAGE_KEY, token);
};

export const getCsrfToken = () => localStorage.getItem(CSRF_STORAGE_KEY) || "";

export const clearCsrfToken = () => localStorage.removeItem(CSRF_STORAGE_KEY);

// Attach the CSRF token to every state-changing request.
api.interceptors.request.use((config) => {
  const method = (config.method || "").toLowerCase();
  if (["post", "put", "patch", "delete"].includes(method)) {
    const token = getCsrfToken();
    if (token) config.headers["X-CSRF-Token"] = token;
  }
  return config;
});

// Authentication redirects are handled only by the shared auth provider.
// Other 401 responses do not clear the whole session or force a page reload.
api.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(error),
);

export default api;
