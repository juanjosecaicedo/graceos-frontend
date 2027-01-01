"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { DataTableDeleteDialog } from "@/components/data-table/data-table-delete-dialog";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useTranslation } from "@/context/i18n-context";
import { useCollectionAccess } from "../../hooks/useCollectionAccess";
import { useCollectionMutations } from "../../hooks/useCollectionMutations";
import type { CollectionResource } from "../../types";
import { CloseDialog } from "./close-dialog";

const ITEM = "min-h-10";

export function CollectionMenu({ collection }: { collection: CollectionResource }) {
  const { t, locale } = useTranslation();
  const router = useRouter();
  const [dialog, setDialog] = useState<"close" | "delete" | null>(null);
  const { toggle, destroy } = useCollectionMutations();
  const { canEdit, canReopen, canDelete } = useCollectionAccess(collection);
  const list = `/${locale}/event-collections`;
  if (!canEdit && !canReopen && !canDelete) return null;

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className="h-11 sm:h-9">{t("eventCollections.actions.options")}<ChevronDown aria-hidden="true" /></Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-48">
          {canEdit && <DropdownMenuItem asChild className={ITEM}><Link href={`${list}/${collection.id}/edit`}>{t("eventCollections.actions.edit_collection")}</Link></DropdownMenuItem>}
          {canEdit && <DropdownMenuItem className={ITEM} onSelect={() => setDialog("close")}>{t("eventCollections.close.action")}</DropdownMenuItem>}
          {canReopen && <DropdownMenuItem className={ITEM} onSelect={() => toggle.mutate({ id: collection.id, close: false })}>{t("eventCollections.actions.reopen")}</DropdownMenuItem>}
          {canDelete && <DropdownMenuItem variant="destructive" className={ITEM} onSelect={() => setDialog("delete")}>{t("eventCollections.delete.action")}</DropdownMenuItem>}
        </DropdownMenuContent>
      </DropdownMenu>
      <CloseDialog collection={collection} open={dialog === "close"} onClose={() => setDialog(null)} />
      <DataTableDeleteDialog
        open={dialog === "delete"}
        onOpenChange={(open) => !open && setDialog(null)}
        onConfirm={() => destroy.mutate(collection.id, { onSuccess: () => router.push(list) })}
        title="eventCollections.delete.title"
        description="eventCollections.delete.description"
        confirmButtonText="eventCollections.delete.action"
      />
    </>
  );
}
