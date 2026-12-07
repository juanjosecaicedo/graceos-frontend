import axios, { AxiosError } from "axios";
import { churchHeader } from "@/lib/church-scope/server";
import { MEMBER_TOKEN_COOKIE } from "@/lib/member-token-cookie";
import { publicApiRequest } from "@/lib/public-api-request";
import { isPublicApiPath, webProxyHeaders } from "@/lib/web-proxy-headers";

const api = axios.create({
  baseURL:
    process.env.LARAVEL_INTERNAL_API_URL ||
    process.env.LARAVEL_API_URL ||
    process.env.NEXT_PUBLIC_LARAVEL_API_URL ||
    "http://localhost/api/v1",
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
      result["X-Original-User-Agent"] = userAgent;
    }

    const cfConnectingIp = incomingHeaders.get("cf-connecting-ip");
    const clientIpHeader = incomingHeaders.get("x-client-ip");
    const realIp = incomingHeaders.get("x-real-ip");
    const forwardedFor = incomingHeaders.get("x-forwarded-for");

    let clientIp: string | null = null;
    if (cfConnectingIp) {
      clientIp = cfConnectingIp.trim();
    } else if (clientIpHeader) {
      clientIp = clientIpHeader.trim();
    } else if (realIp) {
      clientIp = realIp.trim();
    } else if (forwardedFor) {
      const ips = forwardedFor.split(",").map((ip) => ip.trim());
      clientIp = ips[0];
    }

    if (clientIp) {
      result["X-Forwarded-For"] = clientIp;
      result["X-Real-IP"] = clientIp;
      result["X-Client-IP"] = clientIp;
    } else if (forwardedFor) {
      result["X-Forwarded-For"] = forwardedFor;
    }

    if (cfConnectingIp) {
      result["CF-Connecting-IP"] = cfConnectingIp.trim();
    }

    return result;
  } catch {
    return {};
  }
}

api.interceptors.request.use(
  async (config) => {
    if (typeof window === "undefined") {
      // The public API identifies members, not staff: an expired staff token
      // would only get these calls rejected.
      if (!isPublicApiPath(config.url)) {
        try {
          const { auth } = await import("@/auth");
          const session = await auth();
          if (session?.user?.access_token) {
            config.headers.set("Authorization", `Bearer ${session.user.access_token}`);
          }
        } catch {
          // ignore if auth is unavailable
        }

        // Sede activa del selector global; Laravel valida que sea del usuario.
        config.headers.set(await churchHeader(config.url));
      }

      try {
        const forwardHeaders = await getForwardHeaders();
        for (const [key, value] of Object.entries(forwardHeaders)) {
          if (value) {
            config.headers.set(key, value);
          }
        }
      } catch {
        // ignore if headers forwarding fails
      }

      if (isPublicApiPath(config.url)) {
        const { headers, cookies } = await import("next/headers");
        const incoming = await headers();
        const decision = publicApiRequest({
          url: config.url!,
          method: config.method ?? "get",
          incoming,
          token: (await cookies()).get(MEMBER_TOKEN_COOKIE)?.value,
          env: process.env,
        });

        if (decision.rejectWith) {
          // Shaped like a Laravel error so every route handler passes it on.
          throw new AxiosError("Request refused", undefined, config, undefined, {
            status: decision.rejectWith,
            statusText: "",
            headers: {},
            config,
            data: { message: decision.rejectWith === 401 ? "Unauthenticated." : "Forbidden." },
          });
        }

        const proxyHeaders = webProxyHeaders(config.url, incoming, process.env);
        for (const [key, value] of Object.entries({ ...decision.headers, ...proxyHeaders })) {
          config.headers.set(key, value);
        }
        // A redirect would carry the secrets to wherever it points.
        config.maxRedirects = 0;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    return Promise.reject(error);
  }
);

export default api;
