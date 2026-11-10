import type { TFunction } from "@/context/i18n-context"

export const getLevelLabel = (level: string, t: TFunction) => {
  const levels: Record<string, string> = {
    new_believer: t("members.filters.new_believer"),
    growing: t("members.filters.growing"),
    mature: t("members.filters.mature"),
    leader: t("members.filters.leader"),
  }
  return levels[level] || level
}

export const getStatusLabel = (status: string, t: TFunction) => {
  const statuses: Record<string, string> = {
    activo: t("members.filters.active"),
    inactivo: t("members.filters.inactive"),
    transferido: t("members.filters.transferred"),
    active: t("members.filters.active"),
    inactive: t("members.filters.inactive"),
    transferred: t("members.filters.transferred"),
  }
  return statuses[status] || status
}

export const getDocumentTypeLabel = (type: string, t: TFunction) => {
  const types: Record<string, string> = {
    national_id: t("members.document_type.cedula"),
    passport: t("members.document_type.pasaporte"),
    foreign_id: t("members.document_type.cedula_extranjeria"),
    identity_card: t("members.document_type.tarjeta_identidad"),
    other: t("members.document_type.otro"),
    cedula: t("members.document_type.cedula"),
    pasaporte: t("members.document_type.pasaporte"),
    cedula_extranjeria: t("members.document_type.cedula_extranjeria"),
    tarjeta_identidad: t("members.document_type.tarjeta_identidad"),
    otro: t("members.document_type.otro"),
  }
  return types[type] || type
}

export const getSpiritualBadgeClass = (level: string) => {
  switch (level) {
    case "leader":
      return "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30"
    case "mature":
      return "bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 border-indigo-500/30"
    case "growing":
      return "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30"
    default:
      return "bg-purple-500/15 text-purple-700 dark:text-purple-400 border-purple-500/30"
  }
}

