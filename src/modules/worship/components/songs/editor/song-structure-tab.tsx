"use client";

import { DndContext, DragEndEvent, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors } from "@dnd-kit/core";
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { useFieldArray, useFormContext } from "react-hook-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslation } from "@/context/i18n-context";
import { SongFormValues } from "../../../validations";
import { SongStructureAvailable } from "./song-structure-available";
import { SongStructureRow } from "./song-structure-row";

/** The order the song is played in. A repeated part uses ×2 instead of a second copy. */
export function SongStructureTab() {
  const { t } = useTranslation();
  const { control } = useFormContext<SongFormValues>();
  const { fields, append, remove, move } = useFieldArray({ control, name: "structure" });
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const from = fields.findIndex((f) => f.id === active.id);
    const to = fields.findIndex((f) => f.id === over.id);
    if (from >= 0 && to >= 0) move(from, to);
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[3fr_2fr]">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t("worship.songs.editor.structure_title")}</CardTitle>
          <p className="text-sm text-muted-foreground">{t("worship.songs.editor.structure_help")}</p>
        </CardHeader>
        <CardContent className="space-y-2">
          {fields.length === 0 && <p className="py-6 text-center text-sm text-muted-foreground">{t("worship.songs.editor.structure_empty")}</p>}
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={fields.map((f) => f.id)} strategy={verticalListSortingStrategy}>
              {fields.map((field, index) => (
                <SongStructureRow key={field.id} id={field.id} index={index} onRemove={() => remove(index)} />
              ))}
            </SortableContext>
          </DndContext>
        </CardContent>
      </Card>
      <SongStructureAvailable onAdd={(name) => append({ name, repeat: 1 })} />
    </div>
  );
}
