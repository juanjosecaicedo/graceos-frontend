"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { useGroupCompetitions } from "../../hooks/useChallengeGameQueries";
import { CompetitionListTable } from "./competition-list-table";
import { CompetitionStandings } from "./competition-standings";

/** Cell competitions: the list and the table of the one chosen (the active one first). */
export function ChallengeCompetitions() {
  const { t, locale } = useTranslation();
  const { data, isLoading } = useGroupCompetitions({ per_page: 50 });
  const [selected, setSelected] = useState<string | undefined>();
  const competitions = data?.data ?? [];
  const shown = selected ?? (competitions.find((c) => c.attributes.status === "active") ?? competitions[0])?.id;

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

  if (competitions.length === 0) {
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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">{t("daily_challenges.competitions.description")}</p>
        {newButton}
      </div>
      <CompetitionListTable competitions={competitions} selectedId={shown} onSelect={setSelected} />
      {shown && <CompetitionStandings id={shown} />}
    </div>
  );
}
