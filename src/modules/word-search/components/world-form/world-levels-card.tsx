"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { useWordSearchLevelMutations } from "../../hooks/useWordSearchLevelMutations";
import { WordSearchWorldResource } from "../../types";
import { WorldLevelRow } from "./world-level-row";

/** The levels of a world, in order, with their grids' size and words. */
export function WorldLevelsCard({ world }: { world: WordSearchWorldResource }) {
  const { t, locale } = useTranslation();
  const { reorder, destroy } = useWordSearchLevelMutations();
  const levels = world.attributes.levels ?? [];

  const move = (index: number, delta: number) => {
    const ids = levels.map((l) => Number(l.id));
    [ids[index], ids[index + delta]] = [ids[index + delta], ids[index]];
    reorder.mutate({ worldId: world.id, ids });
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2">
        <CardTitle>{t("word_search.levels.title", { count: levels.length })}</CardTitle>
        <PermissionGuard permissions={[PERMISSIONS.WORD_SEARCH.MANAGE]}>
          <Button asChild size="sm">
            <Link href={`/${locale}/word-search/levels/create?world=${world.id}`}>
              <Plus data-icon="inline-start" />
              {t("word_search.levels.new_button")}
            </Link>
          </Button>
        </PermissionGuard>
      </CardHeader>
      <CardContent className="flex flex-col divide-y">
        {levels.length === 0 && <p className="text-sm text-muted-foreground">{t("word_search.levels.empty")}</p>}
        {levels.map((level, index) => (
          <WorldLevelRow
            key={level.id}
            level={level}
            canMoveUp={index > 0}
            canMoveDown={index < levels.length - 1}
            busy={reorder.isPending}
            onMove={(delta) => move(index, delta)}
            onDelete={() => destroy.mutate(level.id)}
          />
        ))}
      </CardContent>
    </Card>
  );
}
