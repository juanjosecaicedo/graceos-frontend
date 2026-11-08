"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, Video, FileText, XCircle } from "lucide-react";
import { AppointmentResource, AppointmentStatus } from "../types";

interface Props {
  appointment: AppointmentResource;
  onCancel: (id: string | number) => void;
  formatDate: (dateString: string) => string;
  getStatusBadge: (status: AppointmentStatus, label?: string) => React.ReactNode;
  t: (key: string) => string;
}

export function PublicAppointmentCard({ appointment, onCancel, formatDate, getStatusBadge, t }: Props) {
  const attr = appointment.attributes;
  const category = attr.category?.data?.attributes;
  const canCancel = attr.status === "pending" || attr.status === "confirmed";

  return (
    <Card className="border border-border/60 hover:border-primary/40 transition-all shadow-xs hover:shadow-md overflow-hidden">
      <CardContent className="p-5">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-2 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              {getStatusBadge(attr.status as AppointmentStatus, attr.status_label)}
              {category && (
                <Badge variant="outline" style={{ borderColor: category.color, color: category.color, backgroundColor: `${category.color}15` }} className="font-medium">
                  {category.name}
                </Badge>
              )}
              <Badge variant="secondary" className="flex items-center gap-1 text-xs">
                {attr.type === "virtual" ? (
                  <><Video className="h-3 w-3 text-blue-500" /> {t("appointments.form.type_virtual")}</>
                ) : (
                  <><MapPin className="h-3 w-3 text-emerald-500" /> {t("appointments.form.type_in_person")}</>
                )}
              </Badge>
            </div>

            <div className="flex items-center gap-2 text-foreground font-semibold text-base">
              <Calendar className="h-4 w-4 text-primary shrink-0" />
              <span>{formatDate(attr.scheduled_at)}</span>
            </div>

            {attr.location && (
              <div className="flex items-start gap-2 text-sm text-muted-foreground">
                <MapPin className="h-4 w-4 shrink-0 mt-0.5" /><span>{attr.location}</span>
              </div>
            )}

            {attr.meeting_link && (
              <div className="flex items-center gap-2 text-sm">
                <Video className="h-4 w-4 text-blue-500 shrink-0" />
                <a href={attr.meeting_link} target="_blank" rel="noreferrer" className="text-blue-600 underline font-medium hover:text-blue-800">
                  {t("appointments.public.online_meeting_link")}
                </a>
              </div>
            )}

            {attr.notes && (
              <div className="flex items-start gap-2 text-xs text-muted-foreground bg-muted/30 p-2.5 rounded-md mt-2">
                <FileText className="h-3.5 w-3.5 shrink-0 mt-0.5" /><span>{attr.notes}</span>
              </div>
            )}
          </div>

          {canCancel && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onCancel(appointment.id)}
              className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 shrink-0 self-end sm:self-center"
            >
              <XCircle className="h-4 w-4 mr-1.5" />
              {t("appointments.public.cancel_appointment")}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

