"use client";

import { useState } from "react";
import { addDays, format } from "date-fns";
import { CalendarOff } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/context/i18n-context";
import { useWorshipUnavailabilities } from "../../hooks/useWorshipSettings";
import { formatWorshipDate } from "../../utils/date";

interface Props {
  churchId: number;
}

export function WorshipUnavailabilitiesCard({ churchId }: Props) {
  const { t, locale } = useTranslation();
  const [from, setFrom] = useState(() => format(new Date(), "yyyy-MM-dd"));
  const [to, setTo] = useState(() => format(addDays(new Date(), 30), "yyyy-MM-dd"));
  const { data } = useWorshipUnavailabilities(churchId, from, to);
  const items = data?.data ?? [];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{t("worship.unavailabilities.title")}</CardTitle>
        <CardDescription>{t("worship.unavailabilities.description")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="w-[160px]" />
          <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="w-[160px]" />
        </div>
        {items.length === 0 ? (
          <p className="py-4 text-sm text-muted-foreground">{t("worship.unavailabilities.empty")}</p>
        ) : (
          <div className="divide-y rounded-lg border">
            {items.map((u) => (
              <div key={u.id} className="flex items-start gap-3 p-3">
                <CalendarOff className="mt-0.5 size-4 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">{u.attributes.full_name}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatWorshipDate(u.attributes.starts_at, locale)} –{" "}
                    {formatWorshipDate(u.attributes.ends_at, locale)}
                    {u.attributes.reason ? ` · ${u.attributes.reason}` : ""}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
