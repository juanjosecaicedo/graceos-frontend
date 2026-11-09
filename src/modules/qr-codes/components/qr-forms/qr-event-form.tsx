"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { EventData } from "../../types/qr-form-data";
import { useTranslation } from "@/context/i18n-context";

interface Props {
  data: EventData;
  onChange: (d: EventData) => void;
}

export function QrEventForm({ data, onChange }: Props) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label>{t("qr-codes.form.event_title")}</Label>
        <Input
          placeholder={t("qr-codes.form.event_title_placeholder")}
          value={data.title}
          onChange={(e) => onChange({ ...data, title: e.target.value })}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label>{t("qr-codes.form.description")}</Label>
        <Textarea
          placeholder={t("qr-codes.form.event_description_placeholder")}
          value={data.description}
          onChange={(e) => onChange({ ...data, description: e.target.value })}
          rows={2}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label>{t("qr-codes.form.location")}</Label>
        <Input
          placeholder={t("qr-codes.form.location_placeholder")}
          value={data.location}
          onChange={(e) => onChange({ ...data, location: e.target.value })}
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <Label>{t("qr-codes.form.start_date")}</Label>
          <Input
            type="date"
            value={data.start_date}
            onChange={(e) => onChange({ ...data, start_date: e.target.value })}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label>{t("qr-codes.form.start_time")}</Label>
          <Input
            type="time"
            value={data.start_time}
            onChange={(e) => onChange({ ...data, start_time: e.target.value })}
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <Label>{t("qr-codes.form.end_date_optional")}</Label>
          <Input
            type="date"
            value={data.end_date}
            onChange={(e) => onChange({ ...data, end_date: e.target.value })}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label>{t("qr-codes.form.end_time_optional")}</Label>
          <Input
            type="time"
            value={data.end_time}
            onChange={(e) => onChange({ ...data, end_time: e.target.value })}
          />
        </div>
      </div>
    </div>
  );
}

