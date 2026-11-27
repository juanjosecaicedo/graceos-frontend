"use client";

import { useMemo } from "react";
import { BellOff, CalendarOff } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { normalizeServiceException } from "@/modules/services/api-client/service-exceptions";
import { getIsoWeekdayFromDate, getTranslatedServiceDayName } from "@/modules/services/components/service-exception-type-fields";
import { useServices } from "@/modules/services/hooks/useServicesQueries";

interface EventServiceExceptionPromptProps {
  churchId?: number | null;
  startDate?: string;
  selectedServiceIds: number[];
  onToggleService: (serviceId: number, checked: boolean) => void;
}

export function EventServiceExceptionPrompt({
  churchId,
  startDate,
  selectedServiceIds,
  onToggleService,
}: EventServiceExceptionPromptProps) {
  const { t } = useTranslation();
  const dateOnly = startDate?.slice(0, 10) ?? "";
  const isoDay = getIsoWeekdayFromDate(dateOnly);

  const { data } = useServices(
    { church_id: churchId ? Number(churchId) : undefined, day: isoDay ?? undefined, perPage: 50 },
    { enabled: Boolean(churchId && isoDay) },
  );

  const matchingServices = useMemo(() => {
    if (!churchId || !isoDay) return [];
    return (data?.data ?? []).filter(
      (s) => Number(s.attributes.church_id) === Number(churchId) && Number(s.attributes.day) === isoDay,
    );
  }, [data?.data, churchId, isoDay]);

  if (!dateOnly || !isoDay || matchingServices.length === 0) return null;

  const dayLabel = getTranslatedServiceDayName(isoDay, t);

  return (
    <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-3.5 space-y-2.5">
      <div className="flex items-start gap-2.5">
        <CalendarOff className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
        <div className="space-y-1 text-xs">
          <p className="font-medium text-foreground">
            {t("services.exceptions.event_prompt.title", { day: dayLabel, date: dateOnly })}
          </p>
          <p className="text-muted-foreground">{t("services.exceptions.event_prompt.subtitle")}</p>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 pl-6">
        {matchingServices.map((service) => {
          const serviceId = Number(service.id);
          const existingEx = (service.attributes.upcoming_exceptions ?? [])
            .map(normalizeServiceException)
            .find((ex) => ex.exception_date?.slice(0, 10) === dateOnly);
          const isChecked = selectedServiceIds.includes(serviceId);

          return (
            <label
              key={service.id}
              className="flex items-center justify-between gap-2 rounded-md border bg-background/80 px-2.5 py-2 text-xs cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <Checkbox checked={isChecked} onCheckedChange={(val) => onToggleService(serviceId, Boolean(val))} />
                <div>
                  <span className="font-medium">{service.attributes.name}</span>
                  <span className="ml-1.5 text-muted-foreground">
                    ({service.attributes.start_time?.slice(0, 5)} - {service.attributes.end_time?.slice(0, 5)})
                  </span>
                </div>
              </div>
              {existingEx ? (
                <Badge variant="outline" className="text-[10px]">{t("services.exceptions.event_prompt.already_has_exception")}</Badge>
              ) : isChecked ? (
                <Badge variant="secondary" className="gap-1 text-[10px]">
                  <BellOff className="size-2.5" />
                  {t("services.exceptions.event_prompt.replace_badge")}
                </Badge>
              ) : null}
            </label>
          );
        })}
      </div>
    </div>
  );
}
