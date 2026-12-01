"use client";

import { ArrowDown, ArrowUp, Music, Pencil, Sparkles, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { WorshipSetlistItem } from "../../types";

interface Props {
  item: WorshipSetlistItem;
  index: number;
  total: number;
  canEdit: boolean;
  onMove: (dir: -1 | 1) => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function PlanSetlistRow({ item, index, total, canEdit, onMove, onEdit, onDelete }: Props) {
  const { t } = useTranslation();
  const metaParts = [
    item.lead_name,
    item.tempo ? t("worship.songs.bpm_value", { tempo: item.tempo }) : null,
    item.time_signature,
    item.duration_minutes ? t("worship.plans.setlist.minutes_short", { minutes: item.duration_minutes }) : null,
  ].filter(Boolean);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3">
      <div className="flex items-center gap-3">
        <span className="w-5 text-xs font-semibold text-muted-foreground">{index + 1}.</span>
        {item.type === "song" ? <Music className="size-4 text-primary" /> : <Sparkles className="size-4 text-muted-foreground" />}
        <div>
          <p className="text-sm font-medium">{item.title}</p>
          {metaParts.length > 0 && <p className="text-xs text-muted-foreground">{metaParts.join(" · ")}</p>}
          {item.description && <p className="text-xs text-muted-foreground/80">{item.description}</p>}
        </div>
      </div>
      <div className="flex items-center gap-1.5">
        {item.key && <Badge variant={item.key_overridden ? "default" : "outline"}>{item.key}</Badge>}
        {canEdit && (
          <>
            <Button variant="ghost" size="icon" disabled={index === 0} onClick={() => onMove(-1)} aria-label={t("worship.common.move_up")}>
              <ArrowUp className="size-4" />
            </Button>
            <Button variant="ghost" size="icon" disabled={index === total - 1} onClick={() => onMove(1)} aria-label={t("worship.common.move_down")}>
              <ArrowDown className="size-4" />
            </Button>
            <Button variant="ghost" size="icon" onClick={onEdit} aria-label={t("worship.common.edit")}>
              <Pencil className="size-4" />
            </Button>
            <Button variant="ghost" size="icon" onClick={onDelete} aria-label={t("worship.common.delete")}>
              <Trash2 className="size-4 text-destructive" />
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
