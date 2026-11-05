"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Mail,
  MapPin,
  Calendar,
  Building2,
  Globe,
  Phone,
  Info,
  Hash,
  Pencil,
  Settings as SettingsIcon,
  Layers,
  ExternalLink,
  DollarSign,
  CheckCircle2,
  XCircle,
  Clock,
  Compass,
  Navigation,
} from "lucide-react";
import {
  useChurch,
  useChurchMetas,
} from "@/modules/churches/hooks/useChurchesQueries";
import { useChurchesMutations } from "@/modules/churches/hooks/useChurchesMutations";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { useTranslation } from "@/context/i18n-context";
import AvatarUpload from "@/components/avatar-upload";
import type { PickedFile } from "@/components/file-picker";
import { AnnualPlanningCalendar } from "@/modules/events/components/AnnualPlanningCalendar";

interface Props {
  churchId: string;
}

const TYPE_LABELS: Record<string, string> = {
  church: "Iglesia",
  child_church: "Iglesia Hija",
  cell: "Célula",
  preaching_point: "Punto de predicación",
  mission_field: "Campo misionero",
};

const STATUS_LABELS: Record<string, string> = {
  active: "Activa",
  development: "En Desarrollo",
  inactive: "Inactiva",
  closed: "Cerrada",
};

const STATUS_VARIANTS: Record<
  string,
  "default" | "secondary" | "destructive" | "outline"
> = {
  active: "default",
  development: "secondary",
  inactive: "destructive",
  closed: "outline",
};

function InfoRow({
  icon,
  label,
  value,
  href,
  action,
}: {
  icon: React.ReactNode;
  label: string;
  value?: string | null;
  href?: string;
  action?: React.ReactNode;
}) {
  if (!value) return null;
  return (
    <div className="flex items-start gap-3">
      <div className="size-8 rounded-lg bg-primary/10 text-primary border border-primary/20 flex items-center justify-center shrink-0 mt-0.5">
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-mono font-medium text-muted-foreground uppercase tracking-wider">
          {label}
        </p>
        {href ? (
          <a
            href={href}
            target={href.startsWith("http") ? "_blank" : undefined}
            rel="noopener noreferrer"
            className="text-xs font-semibold text-primary hover:underline break-words flex items-center gap-1"
          >
            <span>{value}</span>
            {href.startsWith("http") && (
              <ExternalLink className="size-3 shrink-0" />
            )}
          </a>
        ) : (
          <p className="text-xs font-semibold text-foreground break-words">
            {value}
          </p>
        )}
        {action}
      </div>
    </div>
  );
}

function FeatureBadge({ label, active }: { label: string; active?: boolean }) {
  return (
    <div
      className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs font-medium transition-all ${
        active
          ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30"
          : "bg-muted/40 text-muted-foreground border-border/80"
      }`}
    >
      {active ? (
        <CheckCircle2 className="size-4 text-emerald-500 shrink-0" />
      ) : (
        <XCircle className="size-4 text-muted-foreground/60 shrink-0" />
      )}
      <span className="truncate">{label}</span>
    </div>
  );
}

export default function ChurchDetailContent({ churchId }: Props) {
  const { t } = useTranslation();
  const { data: churchData, isLoading } = useChurch(churchId);
  const { data: metasData, isLoading: metasLoading } = useChurchMetas(churchId);
  const { update } = useChurchesMutations();

  const church = churchData?.data;
  const attrs = church?.attributes;
  const metas = metasData?.metas;
  const logo = attrs?.logo?.data?.attributes;

  const handleAvatarChange = (file: PickedFile | null) => {
    if (!churchId || !attrs) return;
    update.mutate({
      id: churchId,
      name: attrs.name,
      type: attrs.type,
      city: attrs.city,
      address: attrs.address,
      status: attrs.status,
      logo_id: file ? file.id : null,
    });
  };

  const fullLocation = attrs
    ? [attrs.address, attrs.city, attrs.state].filter(Boolean).join(", ")
    : "";
  const foundationFormatted = attrs?.foundation_date
    ? new Date(attrs.foundation_date).toLocaleDateString("es-CO", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : null;

  // URL de Google Maps basada en coordenadas GPS (lat, lng) o dirección de ubicación
  const googleMapsUrl =
    attrs?.latitude && attrs?.longitude
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${attrs.latitude},${attrs.longitude}`)}`
      : fullLocation
        ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullLocation)}`
        : null;

  return (
    <div className="flex flex-col gap-6">
      {/* Action Header */}
      <PermissionGuard permissions={[PERMISSIONS.CHURCHES.EDIT]}>
        <div className="flex flex-wrap items-center justify-end gap-2">
          <Button variant="outline" size="sm" asChild disabled={!church}>
            <Link href={`/churches/${churchId}/configuration`}>
              <SettingsIcon data-icon="inline-start" />
              {t("churches.config.breadcrumb") ||
                t("churches.form.config_title") ||
                "Configuración"}
            </Link>
          </Button>
          <Button size="sm" asChild disabled={!church}>
            <Link href={`/churches/${churchId}/edit`}>
              <Pencil data-icon="inline-start" />
              {t("common.edit") || "Editar"}
            </Link>
          </Button>
        </div>
      </PermissionGuard>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Identity Card (Logo section preserved exactly per user preference) */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <Card className="border border-border/80 shadow-2xs">
            <CardContent className="pt-6 flex flex-col gap-4">
              {isLoading ? (
                <div className="space-y-3">
                  <Skeleton className="size-16 rounded-full mx-auto" />
                  <Skeleton className="h-5 w-3/4 mx-auto" />
                  <Skeleton className="h-4 w-1/2 mx-auto" />
                </div>
              ) : attrs ? (
                <div className="flex flex-col gap-3">
                  {/* SECCIÓN DEL LOGO & IDENTIDAD (Preservada intacta a petición del usuario) */}
                  <AvatarUpload
                    defaultAvatar={logo?.url}
                    churchId={churchId}
                    onFileChange={handleAvatarChange}
                    disabled={update.isPending}
                  />
                  <div className="space-y-1">
                    <p className="font-bold text-lg leading-tight text-foreground">
                      {attrs.name}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      <Badge variant="outline" className="font-mono text-xs">
                        {t(`churches.types.${attrs.type}`) ||
                          TYPE_LABELS[attrs.type] ||
                          attrs.type}
                      </Badge>
                      <Badge
                        variant={STATUS_VARIANTS[attrs.status] ?? "outline"}
                        className="font-mono text-xs"
                      >
                        {t(`churches.statuses.${attrs.status}`) ||
                          STATUS_LABELS[attrs.status] ||
                          attrs.status}
                      </Badge>
                    </div>
                  </div>

                  <Separator />

                  {/* Resto de datos con UI/UX mejorada y Botón Google Maps */}
                  <div className="w-full flex flex-col gap-3 pt-1">
                    <InfoRow
                      icon={<MapPin className="size-4" />}
                      label={
                        t("churches.detail.address") || "Dirección & Ubicación"
                      }
                      value={fullLocation || null}
                      action={
                        googleMapsUrl ? (
                          <a
                            href={googleMapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-[11px] font-mono font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 px-2 py-0.5 rounded-md transition-colors w-max mt-1.5"
                          >
                            <Navigation className="size-3" />
                            <span>Ver en Google Maps</span>
                            <ExternalLink className="size-2.5 shrink-0" />
                          </a>
                        ) : undefined
                      }
                    />
                    <InfoRow
                      icon={<Mail className="size-4" />}
                      label={t("churches.detail.email") || "Correo Electrónico"}
                      value={attrs.email}
                      href={attrs.email ? `mailto:${attrs.email}` : undefined}
                    />
                    <InfoRow
                      icon={<Calendar className="size-4" />}
                      label={
                        t("churches.detail.foundation") || "Fecha de Fundación"
                      }
                      value={foundationFormatted}
                    />
                    <InfoRow
                      icon={<Building2 className="size-4" />}
                      label={t("churches.detail.district") || "Distrito"}
                      value={attrs.district?.data?.name}
                    />
                    {attrs.parent?.data?.name && (
                      <InfoRow
                        icon={<Layers className="size-4" />}
                        label={
                          t("churches.detail.parent_church") || "Iglesia Matriz"
                        }
                        value={attrs.parent.data.name}
                      />
                    )}
                  </div>
                </div>
              ) : (
                <p className="text-center text-muted-foreground text-sm py-4">
                  {t("churches.detail.not_found") || "Iglesia no encontrada"}
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Executive Overview & Config Services Cards */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          {/* Card 1: Información General & Jerarquía */}
          <Card className="border border-border/80 shadow-2xs">
            <CardHeader className="pb-3 border-b border-border/60">
              <div className="flex items-center gap-2">
                <div className="size-9 rounded-xl bg-primary/10 text-primary border border-primary/20 flex items-center justify-center shrink-0">
                  <Info className="size-4" />
                </div>
                <div>
                  <CardTitle className="text-base font-bold">
                    {t("churches.detail.general_info") || "Información General"}
                  </CardTitle>
                  <CardDescription className="text-xs">
                    {t("churches.detail.general_desc") ||
                      "Ubicación, jerarquía y registro oficial"}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-4">
              {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <Skeleton key={i} className="h-28 rounded-xl" />
                  ))}
                </div>
              ) : attrs ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {/* Sub-card 1: Ubicación & Mapa GPS */}
                  <div className="p-3.5 rounded-xl border border-border/80 bg-muted/20 flex flex-col gap-2 justify-between">
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-semibold text-xs">
                        <MapPin className="size-4" />
                        <span>
                          {t("churches.detail.location_title") ||
                            "Ubicación & Dirección"}
                        </span>
                      </div>
                      <div className="flex flex-col gap-1 text-xs">
                        <span className="font-semibold text-foreground">
                          {attrs.address || "Sin dirección"}
                        </span>
                        <span className="text-muted-foreground font-mono">
                          {[attrs.city, attrs.state]
                            .filter(Boolean)
                            .join(", ") || "Sin ciudad"}
                        </span>
                      </div>
                    </div>

                    {/* Botón GPS interactivo para Google Maps */}
                    {googleMapsUrl && (
                      <a
                        href={googleMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-between text-[11px] font-mono font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 px-2.5 py-1.5 rounded-lg transition-colors mt-2"
                      >
                        <div className="flex items-center gap-1.5">
                          <Compass className="size-3.5 text-emerald-500" />
                          <span>
                            {attrs.latitude && attrs.longitude
                              ? `GPS: ${attrs.latitude}, ${attrs.longitude}`
                              : "Google Maps"}
                          </span>
                        </div>
                        <ExternalLink className="size-3 shrink-0" />
                      </a>
                    )}
                  </div>

                  {/* Sub-card 2: Jerarquía & Matriz */}
                  <div className="p-3.5 rounded-xl border border-border/80 bg-muted/20 flex flex-col gap-2">
                    <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-semibold text-xs">
                      <Building2 className="size-4" />
                      <span>
                        {t("churches.detail.hierarchy_title") ||
                          "Jerarquía & Tipo"}
                      </span>
                    </div>
                    <div className="flex flex-col gap-1 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">
                          ID Oficial:
                        </span>
                        <span className="font-mono font-bold bg-muted px-1.5 py-0.5 rounded border border-border">
                          #{church?.id}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">
                          Tipo de Entidad:
                        </span>
                        <Badge
                          variant="outline"
                          className="text-[10px] font-mono py-0 px-1.5"
                        >
                          {t(`churches.types.${attrs.type}`) ||
                            TYPE_LABELS[attrs.type] ||
                            attrs.type}
                        </Badge>
                      </div>
                      {attrs.parent?.data?.name && (
                        <div className="flex flex-col gap-0.5 pt-1">
                          <span className="text-[10px] text-muted-foreground font-mono uppercase">
                            Iglesia Matriz:
                          </span>
                          <span className="font-semibold text-foreground truncate">
                            {attrs.parent.data.name}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Sub-card 3: Fechas & Historial */}
                  <div className="p-3.5 rounded-xl border border-border/80 bg-muted/20 flex flex-col gap-2 sm:col-span-2 lg:col-span-1">
                    <div className="flex items-center gap-2 text-purple-600 dark:text-purple-400 font-semibold text-xs">
                      <Clock className="size-4" />
                      <span>
                        {t("churches.detail.history_title") ||
                          "Registro & Fechas"}
                      </span>
                    </div>
                    <div className="flex flex-col gap-1.5 text-xs">
                      <div>
                        <span className="text-[10px] text-muted-foreground font-mono block">
                          Fecha de Fundación:
                        </span>
                        <span className="font-semibold text-foreground">
                          {foundationFormatted || "No registrada"}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-muted-foreground font-mono block">
                          Fecha de Registro:
                        </span>
                        <span className="font-mono text-muted-foreground">
                          {attrs.created_at || "-"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : null}
            </CardContent>
          </Card>

          {/* Card 2: Configuración & Servicios (`metas`) */}
          <Card className="border border-border/80 shadow-2xs">
            <CardHeader className="pb-3 border-b border-border/60">
              <div className="flex items-center gap-2">
                <div className="size-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center justify-center shrink-0">
                  <Globe className="size-4" />
                </div>
                <div>
                  <CardTitle className="text-base font-bold">
                    {t("churches.detail.config_services") ||
                      "Configuración & Servicios"}
                  </CardTitle>
                  <CardDescription className="text-xs">
                    {t("churches.detail.config_desc") ||
                      "Parámetros de operación, finanzas y notificaciones"}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-4 flex flex-col gap-5">
              {metasLoading ? (
                <div className="space-y-3">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <Skeleton key={i} className="h-10 w-full rounded-lg" />
                  ))}
                </div>
              ) : metas ? (
                <div className="flex flex-col gap-5">
                  {/* Canales de Comunicación & Finanzas */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {/* Sitio Web */}
                    <div className="p-3 rounded-xl border border-border/80 bg-muted/20 flex flex-col gap-1">
                      <div className="flex items-center gap-1.5 text-blue-600 dark:text-blue-400 text-xs font-medium">
                        <Globe className="size-3.5" />
                        <span>
                          {t("churches.detail.website") || "Sitio Web"}
                        </span>
                      </div>
                      {metas.website_url ? (
                        <a
                          href={metas.website_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-semibold text-primary hover:underline truncate flex items-center gap-1"
                        >
                          <span className="truncate">
                            {metas.website_url.replace(/^https?:\/\//, "")}
                          </span>
                          <ExternalLink className="size-3 shrink-0" />
                        </a>
                      ) : (
                        <span className="text-xs text-muted-foreground font-mono">
                          -
                        </span>
                      )}
                    </div>

                    {/* Teléfono */}
                    <div className="p-3 rounded-xl border border-border/80 bg-muted/20 flex flex-col gap-1">
                      <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 text-xs font-medium">
                        <Phone className="size-3.5" />
                        <span>{t("churches.detail.phone") || "Teléfono"}</span>
                      </div>
                      {metas.phone ? (
                        <a
                          href={`tel:${metas.phone}`}
                          className="text-xs font-mono font-semibold text-foreground hover:underline"
                        >
                          {metas.phone}
                        </a>
                      ) : (
                        <span className="text-xs text-muted-foreground font-mono">
                          -
                        </span>
                      )}
                    </div>

                    {/* Moneda */}
                    <div className="p-3 rounded-xl border border-border/80 bg-muted/20 flex flex-col gap-1">
                      <div className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400 text-xs font-medium">
                        <DollarSign className="size-3.5" />
                        <span>{t("churches.detail.currency") || "Moneda"}</span>
                      </div>
                      <span className="text-xs font-mono font-bold text-foreground">
                        {metas.currency || "COP"}
                      </span>
                    </div>

                    {/* Centro de Costo */}
                    <div className="p-3 rounded-xl border border-border/80 bg-muted/20 flex flex-col gap-1">
                      <div className="flex items-center gap-1.5 text-purple-600 dark:text-purple-400 text-xs font-medium">
                        <Hash className="size-3.5" />
                        <span>
                          {t("churches.detail.cost_center") || "Centro Costo"}
                        </span>
                      </div>
                      <span className="text-xs font-mono font-semibold text-foreground truncate">
                        {metas.cost_center || "-"}
                      </span>
                    </div>
                  </div>

                  <Separator />

                  {/* Matriz de Notificaciones y Funciones Activas */}
                  <div className="flex flex-col gap-2">
                    <span className="text-xs font-mono font-semibold text-muted-foreground uppercase tracking-wider">
                      {t("churches.detail.active_features") ||
                        "Servicios & Notificaciones Activas"}
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                      <FeatureBadge
                        label={
                          t("churches.detail.birthday_msg") ||
                          "Mensajes de Cumpleaños"
                        }
                        active={metas.enable_birthday_messages === "1"}
                      />
                      <FeatureBadge
                        label={
                          t("churches.detail.service_reminders") ||
                          "Recordatorios de Culto"
                        }
                        active={metas.enable_service_reminders === "1"}
                      />
                      <FeatureBadge
                        label={
                          t("churches.detail.public_reg") ||
                          "Registro Público Miembros"
                        }
                        active={
                          metas.enable_public_registration_members === "1"
                        }
                      />
                      <FeatureBadge
                        label={
                          t("churches.detail.event_notif") ||
                          "Notificaciones de Eventos"
                        }
                        active={metas.enable_event_notifications === "1"}
                      />
                      <FeatureBadge
                        label={
                          t("churches.detail.news_notif") ||
                          "Notificaciones de Noticias"
                        }
                        active={metas.enable_news_notifications === "1"}
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-muted-foreground font-mono">
                  {t("churches.detail.no_config") ||
                    "Sin configuración registrada."}
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Programación y Planeación Anual de la Iglesia */}
      <Card className="border border-border/80 shadow-2xs">
        <CardHeader className="pb-3 border-b border-border/80">
          <div className="flex items-center gap-2.5">
            <div className="size-9 rounded-xl bg-primary/10 text-primary border border-primary/20 flex items-center justify-center">
              <Calendar className="size-5" />
            </div>
            <div>
              <CardTitle className="text-lg">
                {t("churches.detail.planning_title") || "Programación Anual de Eventos"}
              </CardTitle>
              <CardDescription>
                {t("churches.detail.planning_desc") || "Calendario panorámico de 12 meses, borradores y eventos planeados para esta iglesia."}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          <AnnualPlanningCalendar
            lockedChurchId={Number(churchId)}
            showHeaderTitle={false}
          />
        </CardContent>
      </Card>
    </div>
  );
}
