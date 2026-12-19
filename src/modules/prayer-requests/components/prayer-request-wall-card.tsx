"use client";

import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslation } from "@/context/i18n-context";
import { PrayerRequestResource } from "../types";

interface Props {
  request: PrayerRequestResource;
  canEdit: boolean;
  isMutating: boolean;
  onToggleUrgent: (isUrgent: boolean) => void;
  formatDate: (val: string | null | undefined) => string;
}

/** Urgency, renewal and testimony of a request. */
export function PrayerRequestWallCard({ request, canEdit, isMutating, onToggleUrgent, formatDate }: Props) {
  const { locale, t } = useTranslation();
  const a = request.attributes;

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">{t("prayer_requests.wall_card.title")}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        <div>
          <p className="text-xs text-muted-foreground">{t("prayer_requests.wall_card.renewal")}</p>
          <p className="font-medium">
            {a.needs_renewal
              ? t("prayer_requests.wall_card.renewal_requested", { date: formatDate(a.renewal_requested_at) })
              : a.renewed_at
                ? t("prayer_requests.wall_card.renewed_on", { date: formatDate(a.renewed_at) })
                : t("prayer_requests.wall_card.renewal_none")}
          </p>
        </div>
        {a.testimony_id && (
          <Link href={`/${locale}/testimonies`} className="block text-sm font-medium text-primary hover:underline">
            {t("prayer_requests.wall_card.view_testimony")}
          </Link>
        )}
        {canEdit && a.status === "active" && (
          <Button
            variant="outline" className="w-full justify-start" disabled={isMutating}
            onClick={() => onToggleUrgent(!a.is_urgent)}
          >
            <AlertCircle className="mr-2 h-4 w-4" />
            {t(a.is_urgent ? "prayer_requests.wall_card.remove_urgent" : "prayer_requests.wall_card.mark_urgent")}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
