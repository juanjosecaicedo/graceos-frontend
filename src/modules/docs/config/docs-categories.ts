import {
  BookOpen, CreditCard, HeartHandshake, LucideIcon, MessageSquare, ShieldCheck, Smartphone, Users,
} from "lucide-react";
import type { DocCategoryKey } from "../types";

export const DOC_CATEGORY_ICONS: Record<DocCategoryKey, LucideIcon> = {
  core: BookOpen,
  administration: ShieldCheck,
  people: Users,
  ministry: HeartHandshake,
  finances: CreditCard,
  communications: MessageSquare,
  platform: Smartphone,
};

/** Screen in GraceOS each guide explains, for the "Open in GraceOS" link. */
export const DOC_APP_PATHS: Partial<Record<string, string>> = {
  introduccion: "/profile",
  dashboard: "/dashboard",
  configuracion: "/settings",
  "usuarios-roles": "/users",
  "iglesias-distritos": "/churches",
  "auditoria-respaldos": "/audit-logs",
  miembros: "/members",
  "personal-contratos": "/pastors",
  "visitas-pastorales": "/pastoral-visits",
  eventos: "/events",
  "asistencia-servicios": "/attendance",
  "equipos-voluntariado": "/teams",
  alabanza: "/worship",
  "citas-escuelas": "/appointments",
  inventario: "/inventory",
  "peticiones-oracion": "/prayer-requests",
  "grupos-pequenos": "/small-groups",
  "planes-lectura": "/reading-plans",
  "predicas-series": "/sermons",
  "reto-diario": "/daily-challenges",
  "check-in-infantil": "/kids-checkin",
  finanzas: "/finances",
  facturacion: "/finances/invoices",
  comunicaciones: "/news",
  "almacenamiento-qr": "/storage-manager",
  testimonios: "/testimonies",
  "versiculo-diario": "/platform/daily-verses",
};

/** The three guides suggested to someone new, in order. */
export const DOC_START_HERE = [
  { key: "profile", slug: "introduccion" },
  { key: "church", slug: "configuracion" },
  { key: "members", slug: "miembros" },
] as const;

export const DOCS_OPEN_SEARCH_EVENT = "docs:open-search";
