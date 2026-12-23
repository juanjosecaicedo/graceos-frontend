"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2Icon } from "lucide-react";
import { AlertConfirm } from "@/components/alert-confirm";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslation } from "@/context/i18n-context";
import { StickerGrid } from "./sticker-grid";
import { StickerPackForm } from "./sticker-pack-form";
import { StickerUploadForm } from "./sticker-upload-form";
import { useStickerPacksMutations } from "../hooks/useStickerPacksMutations";
import type { StickerPackResource } from "../types";

/** Datos del paquete, sus stickers y subir uno nuevo, en la misma página. */
export function StickerPackEditor({ pack }: { pack: StickerPackResource }) {
  const router = useRouter();
  const { t, locale } = useTranslation();
  const { update, destroy, addSticker, removeSticker } = useStickerPacksMutations();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const stickers = pack.attributes.stickers ?? [];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader><CardTitle className="text-lg">{t("stickers.detail.stickers_title")}</CardTitle>
          <CardDescription>{t("stickers.detail.stickers_description")}</CardDescription></CardHeader>
        <CardContent className="space-y-6">
          <StickerGrid
            stickers={stickers}
            removingId={removeSticker.isPending ? removeSticker.variables?.stickerId : null}
            onRemove={(s) => removeSticker.mutate({ packId: pack.id, stickerId: s.id })}
          />
          <div className="border-t pt-5">
            <StickerUploadForm
              isPending={addSticker.isPending}
              onSubmit={async (d) => { await addSticker.mutateAsync({ packId: pack.id, ...d }); }}
            />
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle className="text-lg">{t("stickers.detail.pack_title")}</CardTitle></CardHeader>
        <CardContent>
          <StickerPackForm
            initialData={pack}
            isPending={update.isPending}
            onCancel={() => router.push(`/${locale}/stickers`)}
            onSubmit={async (d) => { await update.mutateAsync({ id: pack.id, ...d }); }}
          />
        </CardContent>
      </Card>
      <div className="flex justify-end">
        <Button type="button" variant="outline" className="text-destructive" onClick={() => setConfirmDelete(true)}>
          <Trash2Icon aria-hidden="true" />{t("stickers.detail.delete")}
        </Button>
      </div>
      <AlertConfirm
        open={confirmDelete}
        title={t("stickers.detail.delete_title")}
        message={t("stickers.detail.delete_message", { name: pack.attributes.name })}
        confirmText={t("stickers.detail.delete")}
        cancelText={t("common.cancel")}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={async () => {
          setConfirmDelete(false);
          await destroy.mutateAsync(pack.id);
          router.push(`/${locale}/stickers`);
        }}
      />
    </div>
  );
}
