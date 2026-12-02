"use client";

import { useFormContext, useWatch } from "react-hook-form";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslation } from "@/context/i18n-context";
import { SongFormValues } from "../../../validations";

/** The sections written in Content, ready to be added to the order. */
export function SongStructureAvailable({ onAdd }: { onAdd: (name: string) => void }) {
  const { t } = useTranslation();
  const { control } = useFormContext<SongFormValues>();
  const sections = useWatch({ control, name: "sections" }) ?? [];
  const names = Array.from(new Set(sections.map((s) => s.name.trim()).filter(Boolean)));

  return (
    <Card className="h-fit">
      <CardHeader><CardTitle className="text-base">{t("worship.songs.editor.available_title")}</CardTitle></CardHeader>
      <CardContent>
        {names.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t("worship.songs.editor.available_empty")}</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {names.map((name) => (
              <Button key={name} type="button" variant="outline" size="sm" className="rounded-full" onClick={() => onAdd(name)}>
                <Plus className="mr-1 size-3.5" />{name}
              </Button>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
