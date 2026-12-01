"use client";

import { Building2 } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTranslation } from "@/context/i18n-context";
import { ChurchResource } from "@/modules/churches/types";

interface WorshipChurchBarProps {
  churches: ChurchResource[];
  activeChurchId: number;
  onSelectChurch: (id: number) => void;
}

export function WorshipChurchBar({
  churches,
  activeChurchId,
  onSelectChurch,
}: WorshipChurchBarProps) {
  const { t } = useTranslation();

  if (churches.length <= 1) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-card p-3">
      <div className="flex items-center gap-2">
        <Building2 className="size-4 text-primary" />
        <span className="text-xs font-medium text-muted-foreground">
          {t("worship.common.active_church")}
        </span>
      </div>
      <Select
        value={activeChurchId ? String(activeChurchId) : undefined}
        onValueChange={(val) => onSelectChurch(Number(val))}
      >
        <SelectTrigger className="h-8 w-[240px] text-xs font-medium">
          <SelectValue placeholder={t("worship.common.select_church")} />
        </SelectTrigger>
        <SelectContent>
          {churches.map((church) => (
            <SelectItem key={church.id} value={String(church.id)}>
              {church.attributes.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
