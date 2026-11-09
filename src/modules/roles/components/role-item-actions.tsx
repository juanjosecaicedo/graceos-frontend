"use client";

import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Copy, Pencil, Trash2 } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import type { RoleResource } from "../types";

interface Props {
  role: RoleResource;
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
  onDuplicate: (role: RoleResource) => void;
  onEdit: (role: RoleResource) => void;
  onDelete: (id: string) => void;
}

export function RoleItemActions({
  role,
  canCreate,
  canEdit,
  canDelete,
  onDuplicate,
  onEdit,
  onDelete,
}: Props) {
  const { t } = useTranslation();

  return (
    <div className="flex items-center gap-1 shrink-0">
      {canCreate && (
        <Button variant="ghost" size="icon-sm" onClick={() => onDuplicate(role)} title={t("common.duplicate") || "Duplicar"}>
          <Copy className="size-4 text-muted-foreground hover:text-foreground" />
        </Button>
      )}
      {canEdit && (
        <Button variant="ghost" size="icon-sm" onClick={() => onEdit(role)} title={t("common.edit") || "Editar"}>
          <Pencil className="size-4 text-muted-foreground hover:text-foreground" />
        </Button>
      )}
      {canDelete && (
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="ghost" size="icon-sm" title={t("common.delete") || "Eliminar"}>
              <Trash2 className="size-4 text-destructive/80 hover:text-destructive" />
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{t("roles.delete_dialog.title")}</AlertDialogTitle>
              <AlertDialogDescription>
                {t("roles.delete_dialog.desc").replace("{name}", role.attributes.name)}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{t("roles.delete_dialog.cancel")}</AlertDialogCancel>
              <AlertDialogAction onClick={() => onDelete(role.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                {t("roles.delete_dialog.confirm")}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </div>
  );
}

