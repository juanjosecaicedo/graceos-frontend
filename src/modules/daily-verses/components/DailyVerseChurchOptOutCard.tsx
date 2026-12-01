"use client";

import { useEffect, useState } from "react";
import { Building2, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useChurches } from "@/modules/churches/hooks/useChurchesQueries";
import { useTranslation } from "@/context/i18n-context";
import { useToggleChurchDailyVerse } from "../hooks/useDailyVerseSettings";

const CHURCHES_PER_PAGE = 15;

export function DailyVerseChurchOptOutCard() {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const { data, isLoading } = useChurches({
    page,
    perPage: CHURCHES_PER_PAGE,
    search: debouncedSearch || undefined,
  });
  const toggleMutation = useToggleChurchDailyVerse();

  const churches = data?.data ?? [];
  const meta = data?.meta;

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
        <div className="relative">
          <Search className="size-4 text-muted-foreground absolute left-3 top-2.5" />
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder={t("daily_verse.settings.church_search_placeholder")}
            className="pl-9"
          />
        </div>

        {isLoading && (
          <p className="text-sm text-muted-foreground">{t("common.loading")}</p>
        )}

        {!isLoading && churches.length === 0 && (
          <p className="text-sm text-muted-foreground py-4 text-center">
            {t("daily_verse.settings.church_opt_out_empty")}
          </p>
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

        {meta && meta.last_page > 1 && (
          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              {t("common.previous")}
            </Button>
            <span className="text-xs text-muted-foreground">
              {meta.current_page} / {meta.last_page}
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page >= meta.last_page}
              onClick={() => setPage((p) => p + 1)}
            >
              {t("common.next")}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
