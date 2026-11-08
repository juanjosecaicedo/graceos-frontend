"use client";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTranslation } from "@/context/i18n-context";
import { Eye, MoreVertical, Pencil, Trash2 } from "lucide-react";

interface MaintenanceCardActionsProps {
  title: string;
  hasEvidence: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onOpenEvidence: () => void;
}

export function MaintenanceCardActions({
  title,
  hasEvidence,
  onEdit,
  onDelete,
  onOpenEvidence,
}: MaintenanceCardActionsProps) {
  const { t } = useTranslation();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="size-8"
          aria-label={t("inventories.maintenances.more_actions", { title })}
        >
          <MoreVertical className="size-4" aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="text-xs">
        <DropdownMenuItem onClick={onEdit} className="gap-2">
          <Pencil className="size-3.5" aria-hidden="true" />
          {t("common.edit")}
        </DropdownMenuItem>
        {hasEvidence && (
          <DropdownMenuItem onClick={onOpenEvidence} className="gap-2">
            <Eye className="size-3.5" aria-hidden="true" />
            {t("inventories.maintenances.view_receipt")}
          </DropdownMenuItem>
        )}
        <DropdownMenuItem
          onClick={onDelete}
          className="gap-2 text-destructive focus:text-destructive"
        >
          <Trash2 className="size-3.5" aria-hidden="true" />
          {t("common.delete")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

