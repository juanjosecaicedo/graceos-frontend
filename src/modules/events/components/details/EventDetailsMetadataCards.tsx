"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/utils";
import { EventAttributes } from "@/modules/events/types";
import { Calendar, DollarSign, Globe, MapPin, Ticket, Video } from "lucide-react";

interface EventDetailsMetadataCardsProps {
  attr: EventAttributes;
  t: (key: string) => string;
}

export function EventDetailsMetadataCards({ attr, t }: EventDetailsMetadataCardsProps) {
  const locationType = attr.location_type || "in_person";

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
            <p className="font-semibold text-sm text-foreground">{formatDateTime(attr.start_date)}</p>
          </div>
          {attr.end_date && (
            <div>
              <span className="text-muted-foreground">{t("events.form.end_label") || "Fin"}:</span>
              <p className="font-semibold text-sm text-foreground">{formatDateTime(attr.end_date)}</p>
            </div>
          )}
        </CardContent>
      </Card>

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
            <span>{attr.location || t("events.location_type.online") || "Presencial"}</span>
          </div>
          <p className="text-muted-foreground capitalize">
            {t(`events.location_type.${locationType}`) || locationType}
          </p>
        </CardContent>
      </Card>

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
              {t("events.table.columns.registration_capacity") || "Aforo / Cupos"}:
            </span>
            <span className="font-semibold text-sm">
              {attr.registered_count ?? 0} {attr.max_capacity ? `/ ${attr.max_capacity}` : "(Sin límite)"}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">{t("events.table.columns.price") || "Precio"}:</span>
            {attr.is_paid && attr.price ? (
              <span className="font-semibold text-sm text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5">
                <DollarSign className="h-3.5 w-3.5" />
                {Number(attr.price).toLocaleString("es-CO", { minimumFractionDigits: 2 })} {attr.currency || "COP"}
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
  );
}
