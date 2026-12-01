"use client";

import Link from "next/link";
import { useEvent } from "@/modules/events/hooks/useEvents";
import { EventRegistrationsContent } from "@/modules/events/components/event-registrations-content";
import { useTranslation } from "@/context/i18n-context";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft } from "lucide-react";
import { EventDetailsHeaderCard } from "./details/EventDetailsHeaderCard";
import { EventDetailsMetadataCards } from "./details/EventDetailsMetadataCards";

interface EventDetailsContentProps {
  id: string;
}

export function EventDetailsContent({ id }: EventDetailsContentProps) {
  const { t } = useTranslation();
  const { data: eventResource, isLoading, isError } = useEvent(id);
  const attr = eventResource?.attributes;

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
        <CardTitle className="text-lg text-destructive">{t("events.messages.load_error")}</CardTitle>
        <CardDescription className="mt-2">{t("common.not_found")}</CardDescription>
        <Button asChild variant="outline" className="mt-4 gap-2">
          <Link href="/events">
            <ArrowLeft className="h-4 w-4" />
            {t("common.back_to_list")}
          </Link>
        </Button>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <EventDetailsHeaderCard id={id} attr={attr} t={t} />
      <EventDetailsMetadataCards attr={attr} t={t} />

      <div className="space-y-4 pt-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-foreground">
              {t("events.registrations.event_title") || "Inscripciones del Evento"}
            </h2>
            <p className="text-sm text-muted-foreground">
              {t("events.registrations.event_description") ||
                "Listado de participantes e historial de pagos para este evento."}
            </p>
          </div>
        </div>

        <EventRegistrationsContent eventId={id} />
      </div>
    </div>
  );
}
