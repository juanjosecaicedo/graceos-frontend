import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_LARAVEL_API_URL || "http://localhost/api/v1",
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  paramsSerializer: (params) => {
    const parts: string[] = [];
    for (const [key, value] of Object.entries(params)) {
      if (value === undefined || value === null) continue;
      if (Array.isArray(value)) {
        // JSON:API sparse fieldsets (fields[type]) usan comma-separated
        if (key.startsWith("fields[")) {
          parts.push(`${key}=${encodeURIComponent(value.join(","))}`);
        } else {
          for (const v of value) {
            parts.push(`${key}[]=${encodeURIComponent(v)}`);
          }
        }
      } else {
        parts.push(`${key}=${encodeURIComponent(value)}`);
      }
    }
    return parts.join("&");
  },
});

api.interceptors.request.use(async (config) => {
  if (typeof window === "undefined") {
    try {
      const { auth } = await import("@/auth");
      const session = await auth();
      console.log(session?.user?.access_token);
      if (session?.user?.access_token) {
        config.headers.Authorization = `Bearer ${session.user.access_token}`;
      }
    } catch {
      // ignore if auth is unavailable
    }
  }
  return config;
}, (error) => Promise.reject(error));

api.interceptors.response.use(
  (response) => response,
  (error) => {
    return Promise.reject(error);
  }
);

export default api;
