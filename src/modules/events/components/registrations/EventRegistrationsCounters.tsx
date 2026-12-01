"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { CheckCircle2, Clock, DollarSign, Users } from "lucide-react";

interface RegistrationsCountersData {
  consumed: number;
  maxCap: number;
  capacityPercentage: number;
  pendingCount: number;
  attendedCount: number;
  totalCollected: number;
}

export function EventRegistrationsCounters({
  counters,
  t,
}: {
  counters: RegistrationsCountersData;
  t: (key: string) => string;
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card className="border border-border/80 shadow-2xs">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {t("events.registrations.capacity_occupancy")}
          </CardTitle>
          <Users className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {counters.consumed}
            {counters.maxCap > 0 && (
              <span className="text-muted-foreground text-sm font-normal">
                {" "}/ {counters.maxCap} {t("events.registrations.capacity_spots")}
              </span>
            )}
          </div>
          {counters.maxCap > 0 ? (
            <div className="space-y-1.5 mt-2">
              <Progress value={counters.capacityPercentage} className="h-2" />
              <p className="text-xs text-muted-foreground">
                {counters.capacityPercentage}% {t("events.registrations.capacity_consumed")}
              </p>
            </div>
          ) : (
            <p className="text-xs text-muted-foreground mt-1">{t("events.registrations.no_capacity_limit")}</p>
          )}
        </CardContent>
      </Card>

      <Card className="border border-border/80 shadow-2xs">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {t("events.registrations.pending_registrations")}
          </CardTitle>
          <Clock className="h-4 w-4 text-amber-600 dark:text-amber-400" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-amber-600 dark:text-amber-400">{counters.pendingCount}</div>
          <p className="text-xs text-muted-foreground mt-1">{t("events.registrations.pending_desc")}</p>
        </CardContent>
      </Card>

      <Card className="border border-border/80 shadow-2xs">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {t("events.registrations.confirmed_attendance")}
          </CardTitle>
          <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{counters.attendedCount}</div>
          <p className="text-xs text-muted-foreground mt-1">{t("events.registrations.confirmed_desc")}</p>
        </CardContent>
      </Card>

      <Card className="border border-border/80 shadow-2xs">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {t("events.registrations.total_collected")}
          </CardTitle>
          <DollarSign className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            ${counters.totalCollected.toLocaleString("es-CO", { minimumFractionDigits: 2 })}
          </div>
          <p className="text-xs text-muted-foreground mt-1">{t("events.registrations.collected_desc")}</p>
        </CardContent>
      </Card>
    </div>
  );
}
