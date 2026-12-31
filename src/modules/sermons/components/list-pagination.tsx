"use client";

import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";

/** Solo aparece cuando hay más de una página. */
export function ListPagination({ page, lastPage, onChange }: { page: number; lastPage: number; onChange: (page: number) => void }) {
  const { t } = useTranslation();
  if (lastPage <= 1) return null;

  return (
    <nav aria-label={t("sermons.pagination.label")} className="flex items-center gap-3">
      <Button variant="outline" className="h-11 sm:h-9" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        {t("sermons.pagination.previous")}
      </Button>
      <span className="text-muted-foreground tabular-nums">{t("sermons.pagination.position", { page, total: lastPage })}</span>
      <Button variant="outline" className="h-11 sm:h-9" disabled={page >= lastPage} onClick={() => onChange(page + 1)}>
        {t("sermons.pagination.next")}
      </Button>
    </nav>
  );
}
