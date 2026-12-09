"use client";

import { UserPlus, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { useTranslation } from "@/context/i18n-context";

interface Props {
  filtering: boolean;
  canEdit: boolean;
  onAdd: () => void;
}

export function TeamRosterEmpty({ filtering, canEdit, onAdd }: Props) {
  const { t } = useTranslation();

  if (filtering) {
    return <p className="px-5 py-10 text-center text-sm text-muted-foreground">{t("teams.roster.no_results")}</p>;
  }

  return (
    <Empty className="py-10">
      <EmptyHeader>
        <EmptyMedia variant="icon"><Users /></EmptyMedia>
        <EmptyTitle>{t("teams.roster.empty_title")}</EmptyTitle>
        <EmptyDescription>{t("teams.roster.empty_desc")}</EmptyDescription>
      </EmptyHeader>
      {canEdit && (
        <EmptyContent>
          <Button onClick={onAdd}><UserPlus data-icon="inline-start" />{t("teams.roster.add")}</Button>
        </EmptyContent>
      )}
    </Empty>
  );
}
