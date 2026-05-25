import axios from "axios";
import { camelCase, snakeCase } from "lodash-es";

// Recursive key transformation helpers
export function camelToSnake(obj: any): any {
  if (Array.isArray(obj)) {
    return obj.map(v => camelToSnake(v));
  } else if (obj !== null && obj !== undefined && obj.constructor === Object) {
    return Object.keys(obj).reduce((result, key) => {
      const value = obj[key];
      const newKey = snakeCase(key);
      result[newKey] = camelToSnake(value);
      return result;
    }, {} as any);
  }
  return obj;
}

export function snakeToCamel(obj: any): any {
  if (Array.isArray(obj)) {
    return obj.map(v => snakeToCamel(v));
  } else if (obj !== null && obj !== undefined && obj.constructor === Object) {
    return Object.keys(obj).reduce((result, key) => {
      const value = obj[key];
      const newKey = camelCase(key);
      result[newKey] = snakeToCamel(value);
      return result;
    }, {} as any);
  }
  return obj;
}

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_LARAVEL_API_URL || "http://localhost/api/v1",
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// Request interceptor for camelCase to snake_case conversion and Authorization header
api.interceptors.request.use(async (config) => {
  // Convert payload keys to snake_case
  if (config.data && !(config.data instanceof FormData)) {
    config.data = camelToSnake(config.data);
  }
  if (config.params) {
    config.params = camelToSnake(config.params);
  }

  // Inject Authorization header if on server and session exists
  if (typeof window === "undefined") {
    try {
      const { auth } = await import("@/auth");
      const session = await auth();
      if (session?.user?.access_token) {
        config.headers.Authorization = `Bearer ${session.user.access_token}`;
      }
    } catch (e) {
      // Ignore errors if auth import or execution fails
    }
  }

  return config;
}, (error) => {
  return Promise.reject(error);
});

// Response interceptor for snake_case to camelCase conversion
api.interceptors.response.use((response) => {
  if (response.data) {
    response.data = snakeToCamel(response.data);
  }
  return response;
}, (error) => {
  if (error.response && error.response.data) {
    error.response.data = snakeToCamel(error.response.data);
  }
  return Promise.reject(error);
});

export default api;