"use client";

import { File, FileText, Headphones, ImageIcon, Video } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/context/i18n-context";
import { useStorage } from "../../context/storage-context";
import type { FileKind } from "../../types/items";

const KINDS: { kind: FileKind; icon: typeof File }[] = [
  { kind: "image", icon: ImageIcon },
  { kind: "video", icon: Video },
  { kind: "audio", icon: Headphones },
  { kind: "document", icon: FileText },
  { kind: "other", icon: File },
];

/** Every file of one type, across all folders. Clicking the active one clears it. */
export function TypeFilters() {
  const { t } = useTranslation();
  const { view, nav } = useStorage();

  return (
    <div className="flex flex-col gap-0.5" role="group" aria-label={t("storage_manager.by_type")}>
      {KINDS.map(({ kind, icon: Icon }) => {
        const on = view.type === kind;
        return (
          <button
            key={kind}
            type="button"
            aria-pressed={on}
            onClick={() => nav.setType(on ? null : kind)}
            className={cn(
              "flex min-h-9 items-center gap-2 rounded-md px-2 text-left text-sm hover:bg-muted",
              on && "bg-primary/10 font-semibold text-primary"
            )}
          >
            <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
            {t(`storage_manager.kinds.${kind}`)}
          </button>
        );
      })}
    </div>
  );
}
