"use client";

import { Pencil, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { WorshipPositionResource } from "../../types";

interface Props {
  grouped: [string, WorshipPositionResource[]][];
  canManage: boolean;
  onEdit: (pos: WorshipPositionResource) => void;
  onDelete: (pos: WorshipPositionResource) => void;
}

export function PositionGroupList({ grouped, canManage, onEdit, onDelete }: Props) {
  const { t } = useTranslation();

  if (grouped.length === 0) {
    return <p className="py-4 text-sm text-muted-foreground">{t("worship.positions.empty")}</p>;
  }

  return (
    <div className="space-y-4">
      {grouped.map(([group, items]) => (
        <div key={group} className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            {group === "__other__" ? t("worship.common.others") : group}
          </p>
          <div className="divide-y rounded-lg border">
            {items.map((p) => (
              <div key={p.id} className="flex items-center justify-between gap-2 p-2.5">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">{p.attributes.name}</span>
                  {p.attributes.leads_worship && (
                    <Badge variant="outline" className="text-[11px]">
                      {t("worship.positions.leads_badge")}
                    </Badge>
                  )}
                </div>
                {canManage && (
                  <div className="flex gap-1">
                    <Button size="icon" variant="ghost" onClick={() => onEdit(p)}>
                      <Pencil className="size-4" />
                    </Button>
                    <Button size="icon" variant="ghost" onClick={() => onDelete(p)}>
                      <Trash2 className="size-4 text-destructive" />
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
