"use client";

import { FolderOpen } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { Empty, EmptyHeader, EmptyTitle, EmptyDescription, EmptyMedia } from "@/components/ui/empty";

export function FileListEmpty() {
  const { t } = useTranslation();

  return (
    <div className="py-12 px-4">
      <Empty className="border-0 bg-transparent p-0">
        <EmptyMedia>
          <FolderOpen className="size-10 text-muted-foreground/60" />
        </EmptyMedia>
        <EmptyHeader>
          <EmptyTitle>{t("storage_manager.empty_folder")}</EmptyTitle>
          <EmptyDescription>{t("storage_manager.empty_folder_desc")}</EmptyDescription>
        </EmptyHeader>
      </Empty>
    </div>
  );
}

