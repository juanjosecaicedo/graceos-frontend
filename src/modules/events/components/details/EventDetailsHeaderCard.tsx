"use client";

import Image from "next/image";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { EventAttributes } from "@/modules/events/types";
import { Edit, ImageOff, QrCode } from "lucide-react";

interface EventDetailsHeaderCardProps {
  id: string;
  attr: EventAttributes;
  t: (key: string) => string;
}

export function EventDetailsHeaderCard({ id, attr, t }: EventDetailsHeaderCardProps) {
  const imageUrl = attr.file?.data?.attributes?.url;

  return (
    <Card className="overflow-hidden border border-border/80 shadow-2xs">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 p-6">
        <div className="relative h-44 w-full rounded-lg overflow-hidden border bg-muted/40 flex items-center justify-center shrink-0">
          {imageUrl ? (
            <Image src={imageUrl} alt={attr.title} fill className="object-cover" unoptimized />
          ) : (
            <div className="flex flex-col items-center justify-center text-muted-foreground gap-2">
              <ImageOff className="h-10 w-10 opacity-50" />
              <span className="text-xs">{t("events.table.columns.image") || "Sin imagen"}</span>
            </div>
          )}
        </div>

        <div className="md:col-span-3 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <Badge
                variant="outline"
                className="capitalize font-medium text-xs border-indigo-500/40 text-indigo-700 dark:text-indigo-400 bg-indigo-500/10"
              >
                {attr.category || t("events.table.columns.category") || "Evento"}
              </Badge>
              {attr.is_public ? (
                <Badge variant="outline" className="text-xs border-emerald-500/40 text-emerald-700 dark:text-emerald-400 bg-emerald-500/10">
                  {t("events.visibility.public") || "Público"}
                </Badge>
              ) : (
                <Badge variant="outline" className="text-xs text-muted-foreground">
                  {t("events.visibility.private") || "Privado"}
                </Badge>
              )}
              {attr.target_audience && attr.target_audience !== "general" && (
                <Badge variant="secondary" className="text-xs capitalize">
                  {t(`events.target_audience.${attr.target_audience}`) || attr.target_audience}
                </Badge>
              )}
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-foreground">{attr.title}</h1>
            {attr.description && (
              <div
                className="text-sm text-muted-foreground mt-2 line-clamp-3 prose dark:prose-invert max-w-none"
                dangerouslySetInnerHTML={{ __html: attr.description }}
              />
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border/60">
            <Button
              asChild
              variant="outline"
              size="sm"
              className="gap-2 border-indigo-500/30 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-500/10"
            >
              <Link href="/events/check-in">
                <QrCode className="h-4 w-4" />
                <span>{t("events.registrations.scanner_checkin") || "Escáner / Check-in"}</span>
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
  );
}
