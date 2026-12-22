"use client";

import Link from "next/link";
import { BellRing, LogOut, TriangleAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useTranslation } from "@/context/i18n-context";
import { KidCheckinResource, splitAge } from "../../types";
import { KidAlertDialog } from "./kid-alert-dialog";

export function RosterKidCard({ kid, roomId }: { kid: KidCheckinResource; roomId: string }) {
  const { t } = useTranslation();
  const a = kid.attributes;
  const alert = a.open_alert;

  return (
    <li>
      <Card className="h-full">
        <CardContent className="flex h-full flex-col gap-3 p-4">
          <div>
            <p className="font-medium">{a.child?.full_name}</p>
            <p className="text-xs text-muted-foreground">{t("kids_checkin.age", splitAge(a.child?.age_months))}</p>
          </div>
          {a.allergies && (
            <p className="flex items-center gap-2 text-sm text-destructive">
              <TriangleAlert className="h-4 w-4" aria-hidden="true" />
              {t("kids_checkin.allergy", { allergies: a.allergies })}
            </p>
          )}
          {a.medical_notes && <p className="text-sm">{a.medical_notes}</p>}
          {a.note && <p className="text-sm text-muted-foreground">{a.note}</p>}
          {alert && (
            <Badge variant={alert.status === "unavailable" ? "destructive" : "secondary"} className="w-fit">
              {t(`kids_checkin.alert_status.${alert.status}`)}
              {alert.responded_by ? ` · ${alert.responded_by}` : ""}
            </Badge>
          )}
          <div className="mt-auto flex flex-wrap gap-2">
            <KidAlertDialog checkinId={kid.id} roomId={roomId} childName={a.child?.first_name ?? ""}>
              <Button size="sm" variant="outline"><BellRing className="mr-2 h-4 w-4" />{t("kids_checkin.room.call_parents")}</Button>
            </KidAlertDialog>
            <Button asChild size="sm">
              <Link href={`/kids-checkin/check-ins/${kid.id}/checkout`}><LogOut className="mr-2 h-4 w-4" />{t("kids_checkin.room.hand_over")}</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </li>
  );
}
