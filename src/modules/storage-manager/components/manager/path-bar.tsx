"use client";

import { Fragment } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/context/i18n-context";
import { useStorage } from "../../context/storage-context";
import { isGlobalView } from "../../types/view";
import { plural } from "../../utils/plural";

/** Up button plus clickable ancestors; while searching it says what is being listed. */
export function PathBar() {
  const { t } = useTranslation();
  const { view, nav, path, data } = useStorage();

  if (isGlobalView(view)) {
    const label = view.type ? t(`storage_manager.kinds.${view.type}`) : `“${view.search}”`;
    return (
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {plural(t, "storage_manager.global_results", data.total, { label })}
      </p>
    );
  }

  const crumbs = [{ id: null as string | null, name: t("storage_manager.all_files") }, ...path.segments];
  const parentId = path.current?.parent_id;

  return (
    <nav aria-label={t("storage_manager.path")} className="flex min-w-0 flex-wrap items-center gap-1">
      <Button
        variant="outline"
        size="icon"
        className="size-8"
        disabled={!view.folder_id}
        onClick={() => nav.openFolder(parentId ? String(parentId) : null)}
        aria-label={t("storage_manager.go_up")}
      >
        <ChevronLeft className="size-4" />
      </Button>
      {crumbs.map((crumb, i) => {
        const last = i === crumbs.length - 1;
        return (
          <Fragment key={crumb.id ?? "root"}>
            {i > 0 && <ChevronRight className="size-3.5 text-muted-foreground/70" aria-hidden />}
            <button
              type="button"
              onClick={() => nav.openFolder(crumb.id)}
              aria-current={last ? "page" : undefined}
              className={cn(
                "max-w-48 truncate rounded-md px-1.5 py-1 text-[15px] hover:bg-muted",
                last ? "font-semibold text-foreground" : "text-muted-foreground"
              )}
            >
              {crumb.name}
            </button>
          </Fragment>
        );
      })}
    </nav>
  );
}
