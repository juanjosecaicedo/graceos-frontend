"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { useGroupCompetitions } from "../../hooks/useChallengeGameQueries";
import { CompetitionScope } from "../../types";
import { CompetitionKpis } from "./competition-kpis";
import { CompetitionListTable } from "./competition-list-table";

type Filter = "all" | CompetitionScope;

/** Competitions between cells or churches: scope filter, counters and the list. */
export function ChallengeCompetitions() {
  const { t, locale } = useTranslation();
  const [filter, setFilter] = useState<Filter>("all");
  const { data, isLoading } = useGroupCompetitions({ per_page: 50 });
  const all = data?.data ?? [];
  const competitions = filter === "all" ? all : all.filter((c) => c.attributes.scope === filter);

  const newButton = (
    <PermissionGuard permissions={[PERMISSIONS.DAILY_CHALLENGES.CREATE]}>
      <Button asChild>
        <Link href={`/${locale}/daily-challenges/competitions/create`}>
          <Plus data-icon="inline-start" />
          {t("daily_challenges.competitions.new_button")}
        </Link>
      </Button>
    </PermissionGuard>
  );

  if (isLoading) return <Skeleton className="h-64 w-full rounded-xl" />;

  if (all.length === 0) {
    return (
      <Empty className="border">
        <EmptyHeader>
          <EmptyTitle>{t("daily_challenges.competitions.empty_title")}</EmptyTitle>
          <EmptyDescription>{t("daily_challenges.competitions.empty_description")}</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>{newButton}</EmptyContent>
      </Empty>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-semibold">{t("daily_challenges.competitions.title")}</h2>
          <p className="text-sm text-muted-foreground">{t("daily_challenges.competitions.description")}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ToggleGroup
            type="single" variant="outline" value={filter} onValueChange={(v) => v && setFilter(v as Filter)}
            aria-label={t("daily_challenges.competitions.filter_label")}
          >
            {(["all", "cells", "churches"] as const).map((f) => (
              <ToggleGroupItem key={f} value={f}>{t(`daily_challenges.competitions.filter.${f}`)}</ToggleGroupItem>
            ))}
          </ToggleGroup>
          {newButton}
        </div>
      </div>
      <CompetitionKpis competitions={all} />
      <CompetitionListTable competitions={competitions} />
    </div>
  );
}
