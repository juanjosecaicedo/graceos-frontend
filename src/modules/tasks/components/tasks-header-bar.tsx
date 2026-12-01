"use client";

import React from "react";
import { Building2 } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ChurchResource } from "@/modules/churches/types";
import { useTranslation } from "@/context/i18n-context";

interface TasksHeaderBarProps {
  churches: ChurchResource[];
  activeChurchId: number;
  onSelectChurch: (id: number) => void;
}

export function TasksHeaderBar({
  churches,
  activeChurchId,
  onSelectChurch,
}: TasksHeaderBarProps) {
  const { t } = useTranslation();

  if (churches.length <= 1) return null;

  return (
    <div className="flex items-center justify-between p-3 rounded-xl bg-card border border-border/60">
      <div className="flex items-center gap-2">
        <Building2 className="size-4 text-primary" />
        <span className="text-xs font-medium text-muted-foreground">
          {t("tasks.general.active_church")}
        </span>
      </div>
      <Select
        value={String(activeChurchId)}
        onValueChange={(val) => onSelectChurch(Number(val))}
      >
        <SelectTrigger className="w-[220px] h-8 text-xs font-medium">
          <SelectValue />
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

