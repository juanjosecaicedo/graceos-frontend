"use client";

import { useEffect, useState } from "react";
import { Building2, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useTranslation } from "@/context/i18n-context";
import { useChurches } from "@/modules/churches/hooks/useChurchesQueries";
import { useToggleChurchDailyChallenge } from "../../hooks/useToggleChurchDailyChallenge";

/** Each church can switch the daily challenge off for its own members. */
export function ChallengeChurchToggleCard() {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(search.trim()), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const { data, isLoading } = useChurches({ page, perPage: 10, search: debounced || undefined });
  const toggle = useToggleChurchDailyChallenge();
  const churches = data?.data ?? [];
  const meta = data?.meta;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Building2 className="size-4" aria-hidden="true" />
          {t("daily_challenges.settings.churches_title")}
        </CardTitle>
        <CardDescription>{t("daily_challenges.settings.churches_description")}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" aria-hidden="true" />
          <Input
            value={search} className="pl-9" aria-label={t("daily_challenges.settings.churches_search")}
            placeholder={t("daily_challenges.settings.churches_search")}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        {isLoading && <p className="text-sm text-muted-foreground">{t("common.loading")}</p>}
        {churches.map((church) => {
          const enabled = church.attributes.daily_challenge_enabled ?? true;
          return (
            <div key={church.id} className="flex items-center justify-between rounded-lg border px-3 py-2.5">
              <div>
                <p className="text-sm font-medium">{church.attributes.name}</p>
                <p className="text-xs text-muted-foreground">{church.attributes.city}</p>
              </div>
              <Switch
                checked={enabled} disabled={toggle.isPending}
                aria-label={t("daily_challenges.settings.church_toggle", { church: church.attributes.name })}
                onCheckedChange={(checked) => toggle.mutate({ churchId: church.id, enabled: checked })}
              />
            </div>
          );
        })}
        {meta && meta.last_page > 1 && (
          <div className="flex items-center justify-end gap-2">
            <Button type="button" variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
              {t("common.previous")}
            </Button>
            <span className="text-xs text-muted-foreground">{meta.current_page} / {meta.last_page}</span>
            <Button type="button" variant="outline" size="sm" disabled={page >= meta.last_page} onClick={() => setPage((p) => p + 1)}>
              {t("common.next")}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
