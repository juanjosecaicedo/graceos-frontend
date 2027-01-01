"use client";

import { useState } from "react";
import type { UseFormReturn } from "react-hook-form";
import { useWatch } from "react-hook-form";
import { FilePickerDialog } from "@/components/file-picker";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import type { ItemFormValues } from "../../validations";

const IMAGES = ["image/*"];

export function PhotoField({ form, churchId }: { form: UseFormReturn<ItemFormValues>; churchId?: number }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const url = useWatch({ control: form.control, name: "image_url" });
  const set = (id: number | null, image: string | null) => {
    form.setValue("file_id", id, { shouldDirty: true });
    form.setValue("image_url", image, { shouldDirty: true });
  };

  return (
    <div className="flex w-40 shrink-0 flex-col gap-2">
      {url ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={url} alt={t("eventCollections.item.photo_alt")} className="size-40 rounded-xl object-cover" />
          <div className="flex gap-2">
            <Button type="button" variant="outline" className="h-11 flex-1 sm:h-9" onClick={() => setOpen(true)}>{t("eventCollections.item.photo_change")}</Button>
            <Button type="button" variant="ghost" className="h-11 flex-1 sm:h-9" onClick={() => set(null, null)}>{t("eventCollections.item.photo_remove")}</Button>
          </div>
        </>
      ) : (
        <button type="button" onClick={() => setOpen(true)} className="size-40 rounded-xl border border-dashed border-input bg-muted font-medium hover:bg-muted/70">{t("eventCollections.item.photo_add")}</button>
      )}
      <FilePickerDialog open={open} onOpenChange={setOpen} accept={IMAGES} churchId={churchId} onSelect={(file) => set(file.id, file.url)} />
    </div>
  );
}
