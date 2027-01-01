"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { DataTableDeleteDialog } from "@/components/data-table/data-table-delete-dialog";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { useDeliveryMutations } from "../../hooks/useDeliveryMutations";

export function DeleteDelivery({ id }: { id: string }) {
  const { t, locale } = useTranslation();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const { destroy } = useDeliveryMutations();

  return (
    <PermissionGuard permissions={[PERMISSIONS.EVENT_COLLECTIONS.DELETE]}>
      <div className="border-t pt-5">
        <Button type="button" variant="destructive" className="h-11 px-4 sm:h-10" disabled={destroy.isPending} onClick={() => setOpen(true)}>{t("eventCollections.delivery.delete")}</Button>
        <DataTableDeleteDialog
          open={open}
          onOpenChange={setOpen}
          onConfirm={() => destroy.mutate(id, { onSuccess: () => router.push(`/${locale}/event-collections/delivery`) })}
          title="eventCollections.delivery.delete_title"
          description="eventCollections.delivery.delete_description"
          confirmButtonText="eventCollections.delivery.delete"
        />
      </div>
    </PermissionGuard>
  );
}
