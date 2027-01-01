"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { DataTableDeleteDialog } from "@/components/data-table/data-table-delete-dialog";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { useInventoryMutations } from "../../hooks/useInventoryMutations";
import type { ItemResource } from "../../types/inventory";

export function DeleteItem({ collectionId, item }: { collectionId: string; item: ItemResource }) {
  const { t, locale } = useTranslation();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const { destroy } = useInventoryMutations(collectionId);
  const leave = () => router.push(`/${locale}/event-collections/${collectionId}?tab=inventory`);

  return (
    <PermissionGuard permissions={[PERMISSIONS.EVENT_COLLECTIONS.DELETE]}>
      <div className="border-t pt-5">
        <Button type="button" variant="destructive" className="h-11 px-4 sm:h-10" disabled={destroy.isPending} onClick={() => setOpen(true)}>{t("eventCollections.item.delete")}</Button>
        <DataTableDeleteDialog
          open={open}
          onOpenChange={setOpen}
          onConfirm={() => destroy.mutate(item.id, { onSuccess: leave })}
          title="eventCollections.item.delete_title"
          description="eventCollections.item.delete_description"
          confirmButtonText="eventCollections.item.delete"
        />
      </div>
    </PermissionGuard>
  );
}
