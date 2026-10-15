"use client";

import Image from "next/image";
import Link from "next/link";
import { useEvent } from "@/modules/events/hooks/useEvents";
import { EventRegistrationsContent } from "@/modules/events/components/event-registrations-content";
import { useTranslation } from "@/context/i18n-context";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDateTime } from "@/lib/utils";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { PERMISSIONS } from "@/lib/permissions";
import {
  Calendar,
  MapPin,
  Video,
  Globe,
  DollarSign,
  Edit,
  QrCode,
  ArrowLeft,
  ImageOff,
  Ticket,
} from "lucide-react";

interface EventDetailsContentProps {
  id: string;
}

export function EventDetailsContent({ id }: EventDetailsContentProps) {
  const { t } = useTranslation();
  const { data: eventResource, isLoading, isError } = useEvent(id);
  const attr =
    eventResource?.attributes || (eventResource as any)?.data?.attributes;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-48 w-full rounded-xl" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Skeleton className="h-32 rounded-xl" />
          <Skeleton className="h-32 rounded-xl" />
          <Skeleton className="h-32 rounded-xl" />
        </div>
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    );
  }

  if (isError || !eventResource || !attr) {
    return (
      <Card className="p-8 text-center">
        <CardTitle className="text-lg text-destructive">
          {t("events.messages.load_error") ||
            "Error al cargar los detalles del evento"}
        </CardTitle>
        <CardDescription className="mt-2">
          {t("common.not_found") ||
            "El evento solicitado no existe o no tienes permisos para verlo."}
        </CardDescription>
        <Button asChild variant="outline" className="mt-4 gap-2">
          <Link href="/events">
            <ArrowLeft className="h-4 w-4" />
            {t("common.back_to_list") || "Volver a la lista de eventos"}
          </Link>
        </Button>
      </Card>
    );
  }

  const imageUrl = attr.file?.data?.attributes?.url;
  const locationType = attr.location_type || "in_person";

  return (
    <div className="space-y-6">
      {/* Header / Banner Principal del Evento */}
      <Card className="overflow-hidden border border-border/80 shadow-2xs">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 p-6">
          {/* Imagen del Evento */}
          <div className="relative h-44 w-full rounded-lg overflow-hidden border bg-muted/40 flex items-center justify-center shrink-0">
            {imageUrl ? (
              <Image
                src={imageUrl}
                alt={attr.title}
                fill
                className="object-cover"
                unoptimized
              />
            ) : (
              <div className="flex flex-col items-center justify-center text-muted-foreground gap-2">
                <ImageOff className="h-10 w-10 opacity-50" />
                <span className="text-xs">
                  {t("events.table.columns.image") || "Sin imagen"}
                </span>
              </div>
            )}
          </div>

          {/* Información Principal */}
          <div className="md:col-span-3 flex flex-col justify-between space-y-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <Badge
                  variant="outline"
                  className="capitalize font-medium text-xs border-indigo-500/40 text-indigo-700 dark:text-indigo-400 bg-indigo-500/10"
                >
                  {attr.category ||
                    t("events.table.columns.category") ||
                    "Evento"}
                </Badge>

                {attr.is_public ? (
                  <Badge
                    variant="outline"
                    className="text-xs border-emerald-500/40 text-emerald-700 dark:text-emerald-400 bg-emerald-500/10"
                  >
                    {t("events.visibility.public") || "Público"}
                  </Badge>
                ) : (
                  <Badge
                    variant="outline"
                    className="text-xs text-muted-foreground"
                  >
                    {t("events.visibility.private") || "Privado"}
                  </Badge>
                )}

                {attr.target_audience && attr.target_audience !== "general" && (
                  <Badge variant="secondary" className="text-xs capitalize">
                    {t(`events.target_audience.${attr.target_audience}`) ||
                      attr.target_audience}
                  </Badge>
                )}
              </div>

              <h1 className="text-2xl font-bold tracking-tight text-foreground">
                {attr.title}
              </h1>
              {attr.description && (
                <div
                  className="text-sm text-muted-foreground mt-2 line-clamp-3 prose dark:prose-invert max-w-none"
                  dangerouslySetInnerHTML={{ __html: attr.description }}
                />
              )}
            </div>

            {/* Acciones de la Cabecera */}
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border/60">
              <Button
                asChild
                variant="outline"
                size="sm"
                className="gap-2 border-indigo-500/30 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-500/10"
              >
                <Link href="/events/check-in">
                  <QrCode className="h-4 w-4" />
                  <span>
                    {t("events.registrations.scanner_checkin") ||
                      "Escáner / Check-in"}
                  </span>
                </Link>
              </Button>

              <PermissionGuard permissions={[PERMISSIONS.EVENTS.EDIT]}>
                <Button asChild variant="outline" size="sm" className="gap-2">
                  <Link href={`/events/${id}/editar`}>
                    <Edit className="h-4 w-4" />
                    <span>{t("common.edit") || "Editar Evento"}</span>
                  </Link>
                </Button>
              </PermissionGuard>
            </div>
          </div>
        </div>
      </Card>

      {/* Tarjetas de Detalles y Metadatos */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Fecha y Hora */}
        <Card className="border border-border/80 shadow-2xs">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t("events.form.dates_section") || "Fecha y Hora"}
            </CardTitle>
            <Calendar className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          </CardHeader>
          <CardContent className="space-y-1.5 text-xs">
            <div>
              <span className="text-muted-foreground">
                {t("events.form.start_label").replace("*", "") || "Inicio"}:
              </span>
              <p className="font-semibold text-sm text-foreground">
                {formatDateTime(attr.start_date)}
              </p>
            </div>
            {attr.end_date && (
              <div>
                <span className="text-muted-foreground">
                  {t("events.form.end_label") || "Fin"}:
                </span>
                <p className="font-semibold text-sm text-foreground">
                  {formatDateTime(attr.end_date)}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Ubicación */}
        <Card className="border border-border/80 shadow-2xs">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t("events.table.columns.location") || "Ubicación"}
            </CardTitle>
            {locationType === "online" ? (
              <Video className="h-4 w-4 text-blue-500" />
            ) : locationType === "hybrid" ? (
              <Globe className="h-4 w-4 text-purple-500" />
            ) : (
              <MapPin className="h-4 w-4 text-emerald-500" />
            )}
          </CardHeader>
          <CardContent className="space-y-1.5 text-xs">
            <div className="flex items-center gap-1.5 font-semibold text-sm text-foreground">
              <span>
                {attr.location ||
                  t("events.location_type.online") ||
                  "Presencial"}
              </span>
            </div>
            <p className="text-muted-foreground capitalize">
              {t(`events.location_type.${locationType}`) || locationType}
            </p>
          </CardContent>
        </Card>

        {/* Capacidad y Cobro */}
        <Card className="border border-border/80 shadow-2xs">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t("events.form.pricing_capacity") || "Capacidad y Costo"}
            </CardTitle>
            <Ticket className="h-4 w-4 text-amber-600 dark:text-amber-400" />
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">
                {t("events.table.columns.registration_capacity") ||
                  "Aforo / Cupos"}
                :
              </span>
              <span className="font-semibold text-sm">
                {attr.registered_count ?? 0}{" "}
                {attr.max_capacity ? `/ ${attr.max_capacity}` : "(Sin límite)"}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">
                {t("events.table.columns.price") || "Precio"}:
              </span>
              {attr.is_paid && attr.price ? (
                <span className="font-semibold text-sm text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5">
                  <DollarSign className="h-3.5 w-3.5" />
                  {Number(attr.price).toLocaleString("es-CO", {
                    minimumFractionDigits: 2,
                  })}{" "}
                  {attr.currency || "COP"}
                </span>
              ) : (
                <Badge variant="secondary" className="text-xs font-normal">
                  {t("events.table.free") || "Gratis"}
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Sección de Inscripciones del Evento */}
      <div className="space-y-4 pt-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-foreground">
              {t("events.registrations.event_title") ||
                "Inscripciones del Evento"}
            </h2>
            <p className="text-sm text-muted-foreground">
              {t("events.registrations.event_description") ||
                "Listado de participantes e historial de pagos para este evento."}
            </p>
          </div>
        </div>

        {/* Componente Embebido de Inscripciones para este Evento */}
        <EventRegistrationsContent eventId={id} />
      </div>
    </div>
  );
}
