"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/context/i18n-context";
import { useWorshipSongFolders } from "../../../hooks/useWorshipSongs";
import { useWorshipSongToolsMutations } from "../../../hooks/useWorshipSongToolsMutations";
import { createSongImportSchema } from "../../../validations";
import { SongFacetSelect } from "./song-facet-select";
import { SongImportResult } from "./song-import-result";

interface Props { churchId: number; open: boolean; onClose: () => void; }

const ACCEPT = ".cho,.crd,.chopro,.chordpro,.pro,.txt,.pdf";

export function SongImportDialog({ churchId, open, onClose }: Props) {
  const { t } = useTranslation();
  const { data: folders } = useWorshipSongFolders(churchId);
  const { importSongs } = useWorshipSongToolsMutations();
  const [invalid, setInvalid] = useState<string[] | null>(null);
  const [pdfSupported, setPdfSupported] = useState(true);
  const form = useForm<{ files: File[]; folder_id: string }>({
    resolver: zodResolver(createSongImportSchema(t)),
    defaultValues: { files: [], folder_id: "all" },
  });

  const close = () => { form.reset(); setInvalid(null); onClose(); };
  const submit = form.handleSubmit(async ({ files, folder_id }) => {
    const result = await importSongs.mutateAsync({ churchId, files, folderId: folder_id !== "all" ? Number(folder_id) : undefined });
    setInvalid(result.meta.invalid);
    setPdfSupported(result.meta.pdf_supported !== false);
    if (result.meta.invalid.length === 0) close();
  });

  return (
    <Dialog open={open} onOpenChange={(o) => !o && close()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("worship.songs.import.title")}</DialogTitle>
          <DialogDescription>{t("worship.songs.import.description")}</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <Controller name="files" control={form.control} render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel>{t("worship.songs.import.files")}</FieldLabel>
              <Input type="file" multiple accept={ACCEPT} onChange={(e) => field.onChange(Array.from(e.target.files ?? []))} />
              <FieldDescription>{t("worship.songs.import.files_help")}</FieldDescription>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )} />
          <Controller name="folder_id" control={form.control} render={({ field }) => (
            <Field>
              <FieldLabel>{t("worship.songs.import.folder")}</FieldLabel>
              <SongFacetSelect
                value={field.value}
                allLabel={t("worship.songs.import.no_folder")}
                options={(folders?.data ?? []).map((f) => ({ value: String(f.id), label: f.attributes.name }))}
                onChange={field.onChange}
                className="w-full"
              />
            </Field>
          )} />
          {invalid && invalid.length > 0 && <SongImportResult invalid={invalid} pdfSupported={pdfSupported} />}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={close}>{t("worship.common.close")}</Button>
            <Button type="submit" disabled={importSongs.isPending}>{t("worship.songs.import.submit")}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
