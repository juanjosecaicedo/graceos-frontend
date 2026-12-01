/**
 * Rules for every call this server makes to Laravel's public API.
 *
 * The browser never sees the member token: it lives in an HttpOnly cookie that
 * only this server reads. Because the cookie travels automatically, writes must
 * come from this site.
 */
type Input = {
  url: string
  method: string
  incoming: Pick<Headers, "get">
  token: string | undefined
  env: Record<string, string | undefined>
}

export type PublicApiDecision =
  | { headers: Record<string, string>; rejectWith?: undefined }
  | { rejectWith: 401 | 403 }

/** Member routes anyone may call before having a session. */
const ANONYMOUS_MEMBER_PATHS = new Set([
  "/public/member/auth/request-code",
  "/public/member/auth/verify-code",
])

const READ_METHODS = new Set(["get", "head", "options"])

function isCrossSite(incoming: Pick<Headers, "get">): boolean {
  const origin = incoming.get("origin")

  if (!origin) {
    return incoming.get("sec-fetch-site") === "cross-site"
  }

  const host = incoming.get("x-forwarded-host") ?? incoming.get("host")

  return !URL.canParse(origin) || new URL(origin).host !== host
}

export function publicApiRequest({ url, method, incoming, token, env }: Input): PublicApiDecision {
  if (!READ_METHODS.has(method.toLowerCase()) && isCrossSite(incoming)) {
    return { rejectWith: 403 }
  }

  const needsMember = url.startsWith("/public/member/") && !ANONYMOUS_MEMBER_PATHS.has(url)

  if (needsMember && !token) {
    return { rejectWith: 401 }
  }

  const headers: Record<string, string> = {}
  const apiKey = env.PUBLIC_API_KEY || env.NEXT_PUBLIC_API_KEY

  if (apiKey) headers["X-Public-Api-Key"] = apiKey
  if (token) headers.Authorization = `Bearer ${token}`

  return { headers }
}
