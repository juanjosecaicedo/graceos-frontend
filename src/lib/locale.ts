import "server-only";
import { headers } from "next/headers";
import { defaultLocale } from "@/config/i18n";

export { defaultLocale, locales } from "@/config/i18n";

export async function getLocale() {
  const headerList = await headers();
  return headerList.get("x-next-locale") || defaultLocale;
}
