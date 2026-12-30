import type { TFunction } from "@/context/i18n-context";
import type { MemberAttributes } from "../types/members";
import { getEmergencyContact, toTagList } from "./memberDetailHelpers";

/** Placeholders such as "-" were saved as values; they mean there is nothing. */
const meaningful = (value?: string | null) => (value && /[\p{L}\p{N}]/u.test(value) ? value.trim() : "");

export function parseEmergencyContact(raw: MemberAttributes["emergency_contact"]) {
  const contact = getEmergencyContact(raw);
  return {
    name: meaningful(contact?.name),
    phone: meaningful(contact?.phone),
    relationship: meaningful(contact?.relationship),
  };
}

export type PendingItem = "emergency" | "family" | "skills";

/** `hasFamily` is undefined while it loads: nothing is reported missing until then. */
export function getPendingItems(attrs: MemberAttributes, hasFamily?: boolean): PendingItem[] {
  const contact = parseEmergencyContact(attrs.emergency_contact);
  const items: PendingItem[] = [];
  if (!contact.name || !contact.phone) items.push("emergency");
  if (hasFamily === false) items.push("family");
  if (toTagList(attrs.skills).length === 0) items.push("skills");
  return items;
}

export function yearsSince(date?: string | null, today = new Date()) {
  if (!date) return null;
  const [year, month, day] = date.slice(0, 10).split("-").map(Number);
  if (!year || !month || !day) return null;
  const hadAnniversary = today.getMonth() + 1 > month || (today.getMonth() + 1 === month && today.getDate() >= day);
  return today.getFullYear() - year - (hadAnniversary ? 0 : 1);
}

/** "Activa" and not "Activo" for a woman: the labels exist for each gender. */
const byGender = (gender: string | null) => (gender === "female" ? "female" : "male");

export const getMemberStatusLabel = (attrs: MemberAttributes, t: TFunction) =>
  t(`members.profile.status.${byGender(attrs.gender)}.${attrs.status}`);

export const getMemberMaritalLabel = (attrs: MemberAttributes, t: TFunction) =>
  attrs.marital_status ? t(`members.profile.marital.${byGender(attrs.gender)}.${attrs.marital_status}`) : null;

export const formatDateTime = (date: string, locale: string) =>
  new Date(date).toLocaleString(locale === "en" ? "en-US" : "es-CO", {
    weekday: "long", day: "numeric", month: "long", year: "numeric", hour: "numeric", minute: "2-digit",
  });

export const formatShortDate = (date: string, locale: string) =>
  new Date(`${date}T00:00:00`).toLocaleDateString(locale === "en" ? "en-US" : "es-CO", {
    day: "numeric", month: "short", year: "numeric",
  });

/** Colombian mobiles are often saved without the country code, which WhatsApp needs. */
export function whatsappHref(phone: string) {
  const digits = phone.replace(/\D/g, "");
  return `https://wa.me/${/^3\d{9}$/.test(digits) ? `57${digits}` : digits}`;
}

export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;
