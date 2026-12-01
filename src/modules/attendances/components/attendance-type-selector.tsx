"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ServiceResource } from "@/modules/services/types";
import { EventResource } from "@/modules/events/types";

interface Props {
  type: "service" | "event";
  setType: (val: "service" | "event") => void;
  serviceId: string;
  setServiceId: (val: string) => void;
  eventId: string;
  setEventId: (val: string) => void;
  services: ServiceResource[];
  events: EventResource[];
  onClearMembers: () => void;
  t: (key: string) => string;
}

export function AttendanceTypeSelector({
  type, setType, serviceId, setServiceId, eventId, setEventId, services, events, onClearMembers, t,
}: Props) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <Select
        value={type}
        onValueChange={(val) => {
          setType(val as "service" | "event");
          setServiceId(""); setEventId(""); onClearMembers();
        }}
      >
        <SelectTrigger>
          <SelectValue placeholder={t("attendances.form.type_placeholder")} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="service">{t("attendances.form.type_service")}</SelectItem>
          <SelectItem value="event">{t("attendances.form.type_event")}</SelectItem>
        </SelectContent>
      </Select>

      {type === "service" ? (
        <Select value={serviceId} onValueChange={(val) => { setServiceId(val); onClearMembers(); }}>
          <SelectTrigger>
            <SelectValue placeholder={t("attendances.form.service_placeholder")} />
          </SelectTrigger>
          <SelectContent>
            {services.map((s) => (
              <SelectItem key={s.id} value={s.id.toString()}>{s.attributes.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : (
        <Select value={eventId} onValueChange={(val) => { setEventId(val); onClearMembers(); }}>
          <SelectTrigger>
            <SelectValue placeholder={t("attendances.form.event_placeholder")} />
          </SelectTrigger>
          <SelectContent>
            {events.map((e) => (
              <SelectItem key={e.id} value={e.id.toString()}>{e.attributes.title}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    </div>
  );
}
