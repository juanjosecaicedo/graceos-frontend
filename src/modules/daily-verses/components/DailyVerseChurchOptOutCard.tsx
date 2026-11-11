"use client";

import { Building2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { useChurches } from "@/modules/churches/hooks/useChurchesQueries";
import { useTranslation } from "@/context/i18n-context";
import { useToggleChurchDailyVerse } from "../hooks/useDailyVerseSettings";

export function DailyVerseChurchOptOutCard() {
  const { t } = useTranslation();
  const { data, isLoading } = useChurches({ perPage: 200 });
  const toggleMutation = useToggleChurchDailyVerse();

  const churches = data?.data ?? [];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          <Building2 className="size-4" />
          {t("daily_verse.settings.church_opt_out_title")}
        </CardTitle>
        <CardDescription>
          {t("daily_verse.settings.church_opt_out_desc")}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {isLoading && (
          <p className="text-sm text-muted-foreground">{t("common.loading")}</p>
        )}
        {churches.map((church) => {
          const enabled = church.attributes.daily_verse_enabled ?? true;
          return (
            <div
              key={church.id}
              className="flex items-center justify-between border rounded-lg px-3 py-2.5"
            >
              <div>
                <p className="text-sm font-medium">{church.attributes.name}</p>
                <p className="text-xs text-muted-foreground">
                  {church.attributes.city}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">
                  {enabled
                    ? t("daily_verse.settings.opt_in_active")
                    : t("daily_verse.settings.opt_out_inactive")}
                </span>
                <Switch
                  checked={enabled}
                  disabled={toggleMutation.isPending}
                  onCheckedChange={(checked) =>
                    toggleMutation.mutate({
                      churchId: church.id,
                      enabled: checked,
                    })
                  }
                />
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

