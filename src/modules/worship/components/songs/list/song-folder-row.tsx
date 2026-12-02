"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Folder, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/context/i18n-context";
import { WorshipSongFolderResource } from "../../../types";
import { createSongFolderSchema } from "../../../validations";

interface Props {
  folder: WorshipSongFolderResource;
  onRename: (name: string) => Promise<unknown>;
  onDelete: () => void;
}

export function SongFolderRow({ folder, onRename, onDelete }: Props) {
  const { t } = useTranslation();
  const [editing, setEditing] = useState(false);
  const form = useForm<{ name: string }>({
    resolver: zodResolver(createSongFolderSchema(t)),
    defaultValues: { name: folder.attributes.name },
  });

  const submit = form.handleSubmit(async ({ name }) => {
    await onRename(name);
    setEditing(false);
  });

  return (
    <div className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-muted/50">
      <Folder className="size-4 text-muted-foreground" aria-hidden />
      {editing ? (
        <form onSubmit={submit} className="flex flex-1 items-center gap-1">
          <Controller name="name" control={form.control} render={({ field, fieldState }) => (
            <div className="flex-1">
              <Input autoFocus className="h-8" aria-label={t("worship.songs.folders.name_placeholder")} {...field} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </div>
          )} />
          <Button type="submit" size="icon" variant="ghost" aria-label={t("worship.common.save")}><Check className="size-4" /></Button>
        </form>
      ) : (
        <>
          <span className="flex-1 text-sm">{folder.attributes.name}</span>
          <span className="text-xs text-muted-foreground">{t("worship.songs.folders.count", { count: folder.attributes.songs_count ?? 0 })}</span>
          <Button size="icon" variant="ghost" onClick={() => setEditing(true)} aria-label={t("worship.common.edit")}><Pencil className="size-4" /></Button>
          <Button size="icon" variant="ghost" onClick={onDelete} aria-label={t("worship.common.delete")}><Trash2 className="size-4 text-destructive" /></Button>
        </>
      )}
    </div>
  );
}
