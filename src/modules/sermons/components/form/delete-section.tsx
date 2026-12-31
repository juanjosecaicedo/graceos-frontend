"use client";

import { useState } from "react";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { DataTableDeleteDialog } from "@/components/data-table/data-table-delete-dialog";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";

/** Recibe claves de traducción. */
export function DeleteSection({ label, title, description, isDeleting, onDelete }: {
  label: string;
  title: string;
  description: string;
  isDeleting: boolean;
  onDelete: () => void;
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  return (
    <PermissionGuard permissions={[PERMISSIONS.SERMONS.DELETE]}>
      <div className="border-t pt-5">
        <Button type="button" variant="destructive" className="h-11 px-4 sm:h-10" disabled={isDeleting} onClick={() => setOpen(true)}>{t(label)}</Button>
        <DataTableDeleteDialog open={open} onOpenChange={setOpen} onConfirm={onDelete} title={title} description={description} confirmButtonText={label} />
      </div>
    </PermissionGuard>
  );
}
