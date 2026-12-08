"use client";

import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { useTranslation } from "@/context/i18n-context";
import { useStorage } from "../../context/storage-context";
import { FileDetails } from "./details-panel";

/** Below the wide breakpoint the details open as a side sheet instead of a third column. */
export function DetailsSheet() {
  const { t } = useTranslation();
  const { selection } = useStorage();
  const file = selection.focused?.type === "file" ? selection.focused : null;

  return (
    <Sheet open={Boolean(file)} onOpenChange={(open) => !open && selection.focus(null)}>
      <SheetContent side="right" className="w-full gap-0 overflow-y-auto p-0 sm:max-w-sm [&>button:last-child]:hidden">
        <SheetTitle className="sr-only">{t("storage_manager.details.title")}</SheetTitle>
        {file && <FileDetails file={file} className="rounded-none border-0" />}
      </SheetContent>
    </Sheet>
  );
}
