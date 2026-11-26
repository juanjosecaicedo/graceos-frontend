export function isPublicApiPath(url: string | undefined): boolean {
  return url?.startsWith("/public/") ?? false
}

/**
 * Tells Laravel the real visitor IP so its public rate limits apply per person
 * instead of to this server. Laravel believes it only with the shared secret.
 *
 * The IP is read from a single header that the reverse proxy in front of this app
 * must overwrite (END_USER_IP_HEADER, default x-real-ip). Any other header could
 * be chosen by the visitor.
 */
export function webProxyHeaders(
  url: string | undefined,
  incoming: Pick<Headers, "get">,
  env: Record<string, string | undefined>,
): Record<string, string> {
  const secret = env.WEB_PROXY_SECRET

  // Only relative public API paths, so the secret always goes to Laravel.
  if (!secret || !isPublicApiPath(url)) {
    return {}
  }

  const ip = incoming.get(env.END_USER_IP_HEADER || "x-real-ip")

  return ip ? { "X-Proxy-Secret": secret, "X-End-User-Ip": ip } : {}
}
