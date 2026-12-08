"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { useStorage } from "../../context/storage-context";
import { useFileAccess } from "../../hooks/useFileAccess";
import type { FileItem } from "../../types/items";

export function DetailsAccess({ file }: { file: FileItem }) {
  const { t } = useTranslation();
  const { dialogs, can } = useStorage();
  const { names, isLoading } = useFileAccess(file);

  return (
    <section className="flex flex-col gap-2 border-t pt-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold">{t("storage_manager.details.access")}</h3>
        {can("edit", file) && (
          <Button variant="link" size="sm" className="h-auto p-0" onClick={() => dialogs.openAccess(file.id)}>
            {t("storage_manager.details.manage")}
          </Button>
        )}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {isLoading ? (
          <Skeleton className="h-6 w-40 rounded-full" />
        ) : (
          names.map((name) => (
            <Badge key={name} variant="secondary" className="font-normal">
              {name}
            </Badge>
          ))
        )}
      </div>
    </section>
  );
}
