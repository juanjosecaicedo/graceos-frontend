"use client";

import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { FileText, ListTodo, User } from "lucide-react";
import Link from "next/link";
import { InventoryMaintenanceResource } from "../types";

interface MaintenanceCardFooterProps {
  maintenance: InventoryMaintenanceResource;
  onOpenEvidence: () => void;
}

export function MaintenanceCardFooter({
  maintenance,
  onOpenEvidence,
}: MaintenanceCardFooterProps) {
  const { t, locale } = useTranslation();
  const attr = maintenance.attributes;

  return (
    <div className="flex items-center justify-between text-xs pt-1 border-t flex-wrap gap-2">
      <div className="flex items-center gap-1.5 text-muted-foreground">
        <User className="size-3.5 text-primary" aria-hidden="true" />
        <span>{t("inventories.maintenances.technician")}:</span>
        <span className="font-medium text-foreground">
          {attr.performed_by_name}
        </span>
      </div>
      <div className="flex items-center gap-2">
        {attr.evidence_url && (
          <Button
            variant="outline"
            size="sm"
            onClick={onOpenEvidence}
            className="h-7 text-[11px] gap-1 text-primary border-primary/20 hover:bg-primary/5"
          >
            <FileText className="size-3" aria-hidden="true" />
            {t("inventories.maintenances.attached_receipt")}
          </Button>
        )}
        {attr.task_id && (
          <Button
            variant="ghost"
            size="sm"
            asChild
            className="h-7 text-[11px] gap-1 text-muted-foreground"
          >
            <Link href={`/${locale}/tasks`}>
              <ListTodo className="size-3 text-blue-500" aria-hidden="true" />
              {t("inventories.maintenances.view_associated_task")}
            </Link>
          </Button>
        )}
      </div>
    </div>
  );
}

