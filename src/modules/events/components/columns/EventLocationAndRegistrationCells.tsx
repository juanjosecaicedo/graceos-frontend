"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { DollarSign, Globe, MapPin, Ticket, Users, Video } from "lucide-react";
import { EventAttributes } from "@/modules/events/types";

export function EventLocationCell({ attr, t }: { attr: EventAttributes; t: (key: string) => string }) {
  const locationType = attr.location_type || "in_person";

  return (
    <div className="flex flex-col gap-0.5 text-xs min-w-[140px] max-w-[200px]">
      <div className="flex items-center gap-1 font-medium truncate">
        {locationType === "online" ? (
          <Video className="size-3.5 text-blue-500 shrink-0" />
        ) : locationType === "hybrid" ? (
          <Globe className="size-3.5 text-purple-500 shrink-0" />
        ) : (
          <MapPin className="size-3.5 text-emerald-500 shrink-0" />
        )}
        <span className="truncate" title={attr.location || t("events.location_type.online")}>
          {attr.location || t("events.location_type.online")}
        </span>
      </div>
      <span className="text-[10px] font-mono text-muted-foreground">
        {t(`events.location_type.${locationType}`) || locationType}
      </span>
    </div>
  );
}

export function EventCapacityCell({
  id,
  attr,
  t,
}: {
  id: string;
  attr: EventAttributes;
  t: (key: string) => string;
}) {
  if (!attr.requires_registration) {
    return (
      <div className="flex items-center gap-1 text-xs text-muted-foreground">
        <Users className="size-3.5" />
        <span>{t("events.table.no_registration") || "Sin inscripción"}</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1">
      <Link
        href={`/events/${id}/registrations`}
        className="flex items-center gap-1.5 font-semibold text-xs text-primary hover:underline w-max"
      >
        <Ticket className="size-3.5" />
        <span>
          {attr.registered_count ?? 0}{" "}
          {attr.max_capacity ? `/ ${attr.max_capacity}` : t("events.table.registered") || "inscritos"}
        </span>
      </Link>
      {attr.is_full && (
        <Badge variant="outline" className="text-[10px] font-mono py-0 px-1.5 border-orange-500/40 text-orange-600 bg-orange-500/10 w-max">
          {t("events.table.capacity_full") || "Aforo Lleno"}
        </Badge>
      )}
    </div>
  );
}

export function EventPriceCell({ attr, t }: { attr: EventAttributes; t: (key: string) => string }) {
  if (!attr.is_paid || !attr.price) {
    return (
      <Badge variant="secondary" className="text-xs font-normal">
        {t("events.table.free") || "Gratis"}
      </Badge>
    );
  }

  return (
    <div className="flex items-center gap-1 font-semibold text-xs text-emerald-600 dark:text-emerald-400">
      <DollarSign className="size-3.5" />
      <span>
        ${Number(attr.price).toLocaleString("es-CO", { minimumFractionDigits: 2 })} {attr.currency || "COP"}
      </span>
    </div>
  );
}
