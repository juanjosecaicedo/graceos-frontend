"use client";

import { useEffect } from "react";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTranslation } from "@/context/i18n-context";
import { useTodayServices } from "../../hooks/useKidsCheckinQueries";

interface Props {
  churchId?: number;
  value: number | null;
  onChange: (id: number | null) => void;
}

/** Today's services; the first one is picked by default. */
export function StationServiceSelect({ churchId, value, onChange }: Props) {
  const { t } = useTranslation();
  const { data } = useTodayServices(churchId);
  const services = data?.data ?? [];
  const firstId = services[0]?.id;

  useEffect(() => {
    if (value === null && firstId !== undefined) onChange(firstId);
  }, [firstId, value, onChange]);

  return (
    <Field>
      <FieldLabel htmlFor="station-service">{t("kids_checkin.station.service")}</FieldLabel>
      <Select value={value ? String(value) : ""} onValueChange={(v) => onChange(Number(v))} disabled={services.length === 0}>
        <SelectTrigger id="station-service" className="w-full sm:w-80">
          <SelectValue placeholder={t("kids_checkin.station.no_services")} />
        </SelectTrigger>
        <SelectContent>
          {services.map((service) => (
            <SelectItem key={service.id} value={String(service.id)}>
              {`${service.name} · ${service.start_time.slice(0, 5)}`}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {services.length === 0 && <FieldDescription>{t("kids_checkin.station.no_services_hint")}</FieldDescription>}
    </Field>
  );
}
