"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Controller, useFormContext, useWatch } from "react-hook-form";
import { GripVertical, Minus, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { cn } from "@/lib/utils";
import { SongFormValues } from "../../../validations";

interface Props {
  id: string;
  index: number;
  onRemove: () => void;
}

export function SongStructureRow({ id, index, onRemove }: Props) {
  const { t } = useTranslation();
  const { control } = useFormContext<SongFormValues>();
  const name = useWatch({ control, name: `structure.${index}.name` });
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn("flex items-center gap-2 rounded-xl border bg-background p-2", isDragging && "z-10 border-primary shadow-lg")}
    >
      <button type="button" className="cursor-grab rounded p-1 text-muted-foreground" aria-label={t("worship.songs.editor.move_part", { name })} {...attributes} {...listeners}>
        <GripVertical className="size-4" />
      </button>
      <span className="flex-1 truncate text-sm font-semibold">{name}</span>
      <Controller name={`structure.${index}.repeat`} control={control} render={({ field }) => (
        <div className="flex items-center rounded-lg bg-muted">
          <Button type="button" variant="ghost" size="icon" className="size-8" disabled={field.value <= 1} onClick={() => field.onChange(field.value - 1)} aria-label={t("worship.songs.editor.repeat_less")}>
            <Minus className="size-3.5" />
          </Button>
          <span className="min-w-8 text-center text-sm font-bold">×{field.value}</span>
          <Button type="button" variant="ghost" size="icon" className="size-8" disabled={field.value >= 10} onClick={() => field.onChange(field.value + 1)} aria-label={t("worship.songs.editor.repeat_more")}>
            <Plus className="size-3.5" />
          </Button>
        </div>
      )} />
      <Button type="button" variant="ghost" size="icon" className="size-8" onClick={onRemove} aria-label={t("worship.songs.editor.remove_part", { name })}>
        <X className="size-4" />
      </Button>
    </div>
  );
}
