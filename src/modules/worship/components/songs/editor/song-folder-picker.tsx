"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { useTranslation } from "@/context/i18n-context";
import { useWorshipSongFolders } from "../../../hooks/useWorshipSongs";

interface Props {
  churchId: number;
  value: number[];
  onChange: (ids: number[]) => void;
}

export function SongFolderPicker({ churchId, value, onChange }: Props) {
  const { t } = useTranslation();
  const { data } = useWorshipSongFolders(churchId);
  const folders = data?.data ?? [];

  const toggle = (id: number, checked: boolean) =>
    onChange(checked ? [...value, id] : value.filter((v) => v !== id));

  return (
    <Field>
      <FieldLabel>{t("worship.songs.folders.title")}</FieldLabel>
      {folders.length === 0 ? (
        <FieldDescription>{t("worship.songs.folders.empty")}</FieldDescription>
      ) : (
        <div className="grid gap-2">
          {folders.map((folder) => {
            const id = Number(folder.id);
            return (
              <label key={folder.id} className="flex items-center gap-2 text-sm">
                <Checkbox checked={value.includes(id)} onCheckedChange={(c) => toggle(id, c === true)} />
                {folder.attributes.name}
              </label>
            );
          })}
        </div>
      )}
    </Field>
  );
}
