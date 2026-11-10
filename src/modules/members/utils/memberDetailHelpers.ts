import type { TFunction } from "@/context/i18n-context";

export type BadgeVariant = "default" | "secondary" | "destructive" | "outline";

export const getStatusVariant = (status: string): BadgeVariant => {
  if (status === "active" || status === "activo") return "default";
  if (status === "inactive" || status === "inactivo") return "secondary";
  return "outline";
};

export const getStatusLabel = (status: string, t: TFunction) =>
  ({
    activo: t("members.filters.active"),
    inactivo: t("members.filters.inactive"),
    transferido: t("members.filters.transferred"),
    active: t("members.filters.active"),
    inactive: t("members.filters.inactive"),
    transferred: t("members.filters.transferred"),
  })[status] || status;

export const getLevelVariant = (level: string): BadgeVariant => {
  if (level === "leader") return "default";
  if (level === "mature") return "secondary";
  return "outline";
};

export const getLevelLabel = (level: string, t: TFunction) =>
  ({
    new_believer: t("members.filters.new_believer"),
    growing: t("members.filters.growing"),
    mature: t("members.filters.mature"),
    leader: t("members.filters.leader"),
  })[level] || level;

export const getDocumentTypeLabel = (type: string, t: TFunction) =>
  ({
    national_id: t("members.document_type.cedula"),
    passport: t("members.document_type.pasaporte"),
    foreign_id: t("members.document_type.cedula_extranjeria"),
    identity_card: t("members.document_type.tarjeta_identidad"),
    other: t("members.document_type.otro"),
  })[type] || type;

export const getGenderLabel = (gender: string, t: TFunction) =>
  ({
    male: t("members.form_fields.personal.gender_male"),
    female: t("members.form_fields.personal.gender_female"),
    other: t("members.form_fields.personal.gender_other"),
  })[gender] || gender;

export const getMaritalLabel = (status: string, t: TFunction) =>
  ({
    single: t("members.form_fields.personal.marital_single"),
    married: t("members.form_fields.personal.marital_married"),
    divorced: t("members.form_fields.personal.marital_divorced"),
    widowed: t("members.form_fields.personal.marital_widowed"),
    free_union: t("members.form_fields.personal.marital_free_union"),
  })[status] || status;

export const toTagList = (value: string[] | string | null | undefined): string[] => {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  return value.split(",").map((tag) => tag.trim()).filter(Boolean);
};

export const prettifyTag = (tag: string) =>
  tag.replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());

export const formatLongDate = (date: string | null | undefined, locale = "es") => {
  if (!date) return null;
  const parsed = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return date;
  return parsed.toLocaleDateString(locale === "en" ? "en-US" : "es-CO", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

export const getEmergencyContact = (
  contact: string | Record<string, string> | null,
): { name?: string; phone?: string; relationship?: string } | null => {
  if (!contact) return null;
  if (typeof contact === "string") {
    try {
      return JSON.parse(contact);
    } catch {
      return { name: contact };
    }
  }
  return contact;
};
