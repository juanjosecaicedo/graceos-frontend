"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { useTranslation } from "@/context/i18n-context";
import { useWordSearchWorlds } from "../../hooks/useWordSearchQueries";
import { useWordSearchWorldMutations } from "../../hooks/useWordSearchWorldMutations";
import { WorldRow } from "./world-row";

/** Worlds in play order; the arrows move a world and renumber its levels. */
export function WorldsTable() {
  const { t } = useTranslation();
  const { data: worlds, isLoading } = useWordSearchWorlds();
  const { reorder, destroy } = useWordSearchWorldMutations();

  if (isLoading) return <Skeleton className="h-64 w-full rounded-xl" />;
  if (!worlds?.length) {
    return (
      <Empty className="border">
        <EmptyHeader>
          <EmptyTitle>{t("word_search.worlds.empty_title")}</EmptyTitle>
          <EmptyDescription>{t("word_search.worlds.empty_description")}</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  const move = (index: number, delta: number) => {
    const ids = worlds.map((w) => Number(w.id));
    [ids[index], ids[index + delta]] = [ids[index + delta], ids[index]];
    reorder.mutate(ids);
  };

  return (
    <div className="overflow-x-auto rounded-xl border">
      <Table className="min-w-[760px]">
        <TableHeader>
          <TableRow>
            <TableHead className="w-24">{t("word_search.worlds.order")}</TableHead>
            <TableHead>{t("word_search.worlds.world")}</TableHead>
            <TableHead>{t("word_search.worlds.levels")}</TableHead>
            <TableHead>{t("word_search.worlds.stars_required")}</TableHead>
            <TableHead>{t("word_search.worlds.players")}</TableHead>
            <TableHead>{t("word_search.worlds.status")}</TableHead>
            <TableHead><span className="sr-only">{t("word_search.worlds.actions")}</span></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {worlds.map((world, index) => (
            <WorldRow
              key={world.id}
              world={world}
              canMoveUp={index > 0}
              canMoveDown={index < worlds.length - 1}
              busy={reorder.isPending}
              onMove={(delta) => move(index, delta)}
              onDelete={() => destroy.mutate(world.id)}
            />
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
