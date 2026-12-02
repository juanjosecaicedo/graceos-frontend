"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/context/i18n-context";
import { useWorshipSongFolderMutations } from "../../../hooks/useWorshipSongFolderMutations";
import { useWorshipSongFolders } from "../../../hooks/useWorshipSongs";
import { createSongFolderSchema } from "../../../validations";
import { SongFolderRow } from "./song-folder-row";

interface Props { churchId: number; open: boolean; onClose: () => void; }

export function SongFoldersDialog({ churchId, open, onClose }: Props) {
  const { t } = useTranslation();
  const { data } = useWorshipSongFolders(churchId);
  const { createFolder, renameFolder, deleteFolder } = useWorshipSongFolderMutations(churchId);
  const form = useForm<{ name: string }>({ resolver: zodResolver(createSongFolderSchema(t)), defaultValues: { name: "" } });
  const folders = data?.data ?? [];

  const submit = form.handleSubmit(async ({ name }) => {
    await createFolder.mutateAsync(name);
    form.reset();
  });

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("worship.songs.folders.title")}</DialogTitle>
          <DialogDescription>{t("worship.songs.folders.description")}</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="flex items-start gap-2">
          <Controller name="name" control={form.control} render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid} className="flex-1">
              <Input placeholder={t("worship.songs.folders.name_placeholder")} aria-label={t("worship.songs.folders.name_placeholder")} {...field} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )} />
          <Button type="submit" disabled={createFolder.isPending}><Plus className="mr-1 size-4" />{t("worship.common.add")}</Button>
        </form>
        <div className="max-h-80 space-y-1 overflow-y-auto">
          {folders.length === 0 && <p className="py-4 text-sm text-muted-foreground">{t("worship.songs.folders.empty")}</p>}
          {folders.map((folder) => (
            <SongFolderRow
              key={folder.id}
              folder={folder}
              onRename={(name) => renameFolder.mutateAsync({ id: folder.id, name })}
              onDelete={() => deleteFolder.mutate(folder.id)}
            />
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
