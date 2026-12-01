"use client";

import { Label } from "@/components/ui/label";
import { Building2, Video } from "lucide-react";
import { AppointmentType } from "../types";

interface Props {
  type: AppointmentType;
  setType: (v: AppointmentType) => void;
  t: (key: string) => string;
}

export function PublicAppointmentModalitySelector({ type, setType, t }: Props) {
  return (
    <div className="space-y-2">
      <Label className="text-sm font-semibold">{t("appointments.public.modality_label")}</Label>
      <div className="grid grid-cols-2 gap-4">
        <button
          type="button" onClick={() => setType("in_person")}
          className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all gap-2 ${type === "in_person" ? "border-primary bg-primary/5 text-primary font-semibold" : "border-border text-muted-foreground"}`}
        >
          <Building2 className="h-6 w-6" /><span className="text-sm">{t("appointments.form.type_in_person")}</span>
        </button>
        <button
          type="button" onClick={() => setType("virtual")}
          className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all gap-2 ${type === "virtual" ? "border-primary bg-primary/5 text-primary font-semibold" : "border-border text-muted-foreground"}`}
        >
          <Video className="h-6 w-6" /><span className="text-sm">{t("appointments.public.virtual_online")}</span>
        </button>
      </div>
    </div>
  );
}

