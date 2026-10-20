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

export async function getForwardHeaders(): Promise<Record<string, string>> {
  if (typeof window !== "undefined") {
    return {};
  }

  try {
    const { headers } = await import("next/headers");
    const incomingHeaders = await headers();
    const result: Record<string, string> = {};

    const userAgent = incomingHeaders.get("user-agent");
    if (userAgent) {
      result["User-Agent"] = userAgent;
    }

    const cfConnectingIp = incomingHeaders.get("cf-connecting-ip");
    const realIp = incomingHeaders.get("x-real-ip");
    const forwardedFor = incomingHeaders.get("x-forwarded-for");

    let clientIp: string | null = null;
    if (cfConnectingIp) {
      clientIp = cfConnectingIp.trim();
    } else if (realIp) {
      clientIp = realIp.trim();
    } else if (forwardedFor) {
      clientIp = forwardedFor.split(",")[0].trim();
    }

    if (clientIp) {
      result["X-Forwarded-For"] = clientIp;
      result["X-Real-IP"] = clientIp;
    } else if (forwardedFor) {
      result["X-Forwarded-For"] = forwardedFor;
    }

    return result;
  } catch {
    return {};
  }
}

api.interceptors.request.use(async (config) => {
  if (typeof window === "undefined") {
    try {
      const { auth } = await import("@/auth");
      const session = await auth();
      if (session?.user?.access_token) {
        config.headers.Authorization = `Bearer ${session.user.access_token}`;
      }
    } catch {
      // ignore if auth is unavailable
    }

    try {
      const forwardHeaders = await getForwardHeaders();
      for (const [key, value] of Object.entries(forwardHeaders)) {
        if (value) {
          config.headers[key] = value;
        }
      }
    } catch {
      // ignore if headers forwarding fails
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
