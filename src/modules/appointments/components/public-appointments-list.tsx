"use client";

import { Button } from "@/components/ui/button";
import { PlusCircle, CalendarCheck } from "lucide-react";
import { AppointmentResource, AppointmentStatus } from "../types";
import { PublicAppointmentCard } from "./public-appointment-card";

interface Props {
  appointments: AppointmentResource[];
  isLoading: boolean;
  onBookFirst: () => void;
  onCancel: (id: string | number) => void;
  formatDate: (dateString: string) => string;
  getStatusBadge: (status: AppointmentStatus, label?: string) => React.ReactNode;
  t: (key: string) => string;
}

export function PublicAppointmentsList({
  appointments, isLoading, onBookFirst, onCancel, formatDate, getStatusBadge, t,
}: Props) {
  if (isLoading) {
    return (
      <div className="py-12 text-center space-y-3">
        <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        <p className="text-muted-foreground">{t("appointments.public.loading_appointments")}</p>
      </div>
    );
  }

  if (appointments.length === 0) {
    return (
      <div className="py-12 text-center space-y-4 border-2 border-dashed rounded-xl p-8 bg-muted/10">
        <div className="mx-auto bg-primary/10 w-12 h-12 rounded-full flex items-center justify-center text-primary">
          <CalendarCheck className="h-6 w-6" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-foreground">{t("appointments.public.empty_title")}</h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto mt-1">{t("appointments.public.empty_description")}</p>
        </div>
        <Button onClick={onBookFirst} className="gap-2">
          <PlusCircle className="h-4 w-4" />{t("appointments.public.book_first_appointment")}
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {appointments.map((apt) => (
        <PublicAppointmentCard
          key={apt.id} appointment={apt} onCancel={onCancel} formatDate={formatDate}
          getStatusBadge={getStatusBadge} t={t}
        />
      ))}
    </div>
  );
}

