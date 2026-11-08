"use client";

import Link from "next/link";
import { AlertTriangle, Clock, ChevronRight } from "lucide-react";
import { format } from "date-fns";
import { es, enUS } from "date-fns/locale";
import { useAuth } from "@/context/auth-context";
import { useTranslation } from "@/context/i18n-context";
import { useAppointments } from "@/modules/appointments/hooks/useAppointmentsQueries";
import { Badge } from "@/components/ui/badge";
import UserAvatar from "@/components/user-avatar";
import { PendingAppointmentsSkeleton } from "./pending-appointments-skeleton";

interface Props {
  church: string | number | undefined;
}

export default function PendingAppointmentsAlert({ church }: Props) {
  const { hasPermission } = useAuth();
  const { locale, t } = useTranslation();
  const dateFnsLocale = locale === "es" ? es : enUS;
  const church_id = church as number;
  const canView = hasPermission("view_appointments");

  const { data, isLoading } = useAppointments(
    { status: "pending", perPage: 5, sort_by: "scheduled_at", sort_order: "asc", church_id },
    { enabled: canView },
  );

  if (!canView) return null;
  if (isLoading) return <PendingAppointmentsSkeleton />;
  if (!data?.data?.length) return null;

  const appointments = data.data;
  const total = data.meta?.total ?? appointments.length;

  return (
    <div className="rounded-lg border border-amber-300 bg-amber-50 shadow-xs dark:border-amber-800 dark:bg-amber-950/30">
      <div className="flex items-center gap-2 border-b border-amber-200 px-4 py-3 dark:border-amber-800">
        <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
        <h2 className="font-semibold text-amber-900 dark:text-amber-300">{t("dashboard.pending_appointments.title")}</h2>
        <Badge variant="outline" className="ml-auto border-amber-400 text-amber-800 dark:border-amber-700 dark:text-amber-300">
          {t("dashboard.pending_appointments.count", { count: total })}
        </Badge>
      </div>

      <ul className="divide-y divide-amber-200 dark:divide-amber-800">
        {appointments.map((appointment) => {
          const attrs = appointment.attributes;
          const member = attrs.member?.data;
          const fullName = member ? `${member.first_name} ${member.last_name}` : t("appointments.columns.unassigned");

          return (
            <li key={appointment.id}>
              <Link
                href={`/appointments/${appointment.id}`}
                className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-amber-100/60 dark:hover:bg-amber-900/30"
              >
                <UserAvatar name={fullName} color={member?.color} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium leading-none">{fullName}</p>
                  <p className="mt-1 flex items-center gap-1 text-xs text-amber-700 dark:text-amber-400">
                    <Clock className="h-3 w-3" />
                    {format(new Date(attrs.scheduled_at), "dd MMM yyyy · HH:mm", { locale: dateFnsLocale })}
                  </p>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-amber-500" />
              </Link>
            </li>
          );
        })}
      </ul>

      {total > appointments.length && (
        <div className="border-t border-amber-200 px-4 py-2 text-right dark:border-amber-800">
          <Link href="/appointments" className="text-xs font-medium text-amber-800 hover:underline dark:text-amber-300">
            {t("dashboard.pending_appointments.view_all")}
          </Link>
        </div>
      )}
    </div>
  );
}
