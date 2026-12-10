"use client";

import { useEffect, useState } from "react";
import { Building2, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/context/i18n-context";
import { useChurches } from "@/modules/churches/hooks/useChurchesQueries";
import { useToggleChurchDailyChallenge } from "../../hooks/useToggleChurchDailyChallenge";
import { ChallengeChurchRow } from "./challenge-church-row";

/**
 * Each church can switch the daily challenge off for its own members and, with
 * the network on, stay out of it (its members then play only among themselves).
 */
export function ChallengeChurchToggleCard({ networkOn }: { networkOn: boolean }) {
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
        <CardDescription>
          {t(networkOn ? "daily_challenges.settings.churches_description_network" : "daily_challenges.settings.churches_description")}
        </CardDescription>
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
        {churches.map((church) => (
          <ChallengeChurchRow
            key={church.id} name={church.attributes.name} city={church.attributes.city}
            enabled={church.attributes.daily_challenge_enabled ?? true}
            network={church.attributes.daily_challenge_network ?? true}
            networkOn={networkOn} busy={toggle.isPending}
            onToggle={(field, value) => toggle.mutate({ churchId: church.id, field, value })}
          />
        ))}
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
