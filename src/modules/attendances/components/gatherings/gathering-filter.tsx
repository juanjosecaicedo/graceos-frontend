"use client";

import { useId } from "react";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTranslation } from "@/context/i18n-context";
import { useServices } from "@/modules/services/hooks/useServicesQueries";

export function GatheringFilter({ serviceId, isEvents, onChange }: {
  serviceId?: number;
  isEvents: boolean;
  onChange: (filters: { service_id?: number; type: string }) => void;
}) {
  const { t } = useTranslation();
  const id = useId();
  const { data } = useServices({ perPage: 100 }, { staleTime: 5 * 60 * 1000 });
  const value = isEvents ? "events" : serviceId ? String(serviceId) : "all";

  const choose = (next: string) =>
    onChange({
      service_id: Number(next) || undefined,
      type: next === "events" ? "event" : "",
    });

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Label htmlFor={id} className="font-normal text-muted-foreground">{t("attendances.gatherings.show")}</Label>
      <Select value={value} onValueChange={choose}>
        <SelectTrigger id={id} className="h-11! max-w-full sm:h-10!"><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value="all">{t("attendances.gatherings.all")}</SelectItem>
          {data?.data.map((service) => (
            <SelectItem key={service.id} value={String(service.id)}>{service.attributes.name}</SelectItem>
          ))}
          <SelectItem value="events">{t("attendances.gatherings.events")}</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
