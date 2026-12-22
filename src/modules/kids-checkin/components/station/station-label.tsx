"use client";

import { CheckCircle2, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslation } from "@/context/i18n-context";
import { KidCheckinBatchResource } from "../../types";

/** On-screen label: the code the guardian shows at pickup and each child's room. Printing comes later. */
export function StationLabel({ batch, onDone }: { batch: KidCheckinBatchResource; onDone: () => void }) {
  const { t } = useTranslation();
  const { pickup_code, family, checkins = [] } = batch.attributes;

  return (
    <Card>
      <CardHeader className="items-center text-center">
        <CheckCircle2 className="h-8 w-8 text-primary" aria-hidden="true" />
        <CardTitle>{t("kids_checkin.label.title", { family: family?.name ?? "" })}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="rounded-xl border p-4 text-center">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">{t("kids_checkin.label.code")}</p>
          <p className="mt-1 font-mono text-5xl font-semibold tracking-[0.3em]">{pickup_code}</p>
          <p className="mt-2 text-xs text-muted-foreground">{t("kids_checkin.label.code_hint")}</p>
        </div>
        <ul className="space-y-2">
          {checkins.map((checkin) => (
            <li key={checkin.id} className="rounded-lg border p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="font-medium">{checkin.child?.full_name}</p>
                <p className="text-sm text-muted-foreground">{checkin.room?.name ?? t("kids_checkin.label.no_room")}</p>
              </div>
              {checkin.allergies && (
                <p className="mt-1 flex items-center gap-2 text-sm text-destructive">
                  <TriangleAlert className="h-4 w-4" aria-hidden="true" />
                  {t("kids_checkin.allergy", { allergies: checkin.allergies })}
                </p>
              )}
            </li>
          ))}
        </ul>
        <p className="text-center text-xs text-muted-foreground">{t("kids_checkin.label.printing_pending")}</p>
        <Button size="lg" className="w-full" onClick={onDone}>{t("kids_checkin.label.next_family")}</Button>
      </CardContent>
    </Card>
  );
}
