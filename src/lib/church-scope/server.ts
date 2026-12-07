import { CHURCH_COOKIE, CHURCH_HEADER, CHURCH_UNSCOPED_API } from "./constants";

/** Header de sede para una llamada del servidor a Laravel, leído de la cookie. */
export async function churchHeader(url = ""): Promise<Record<string, string>> {
  const path = url.replace(/^\/+/, "");
  if (/^https?:/.test(path) || CHURCH_UNSCOPED_API.test(path)) return {};

  try {
    const { cookies } = await import("next/headers");
    const value = (await cookies()).get(CHURCH_COOKIE)?.value;

    return value && /^[1-9]\d*$/.test(value) ? { [CHURCH_HEADER]: value } : {};
  } catch {
    // Sin petición en curso (prerender del build) no hay cookie que leer.
    return {};
  }
}
