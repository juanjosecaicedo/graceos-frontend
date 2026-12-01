"use client";

import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { AlertConfirm } from "@/components/alert-confirm";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslation } from "@/context/i18n-context";
import { useWorshipPositions } from "../../hooks/useWorshipSettings";
import { useWorshipSettingsMutations } from "../../hooks/useWorshipSettingsMutations";
import { WorshipPositionResource } from "../../types";
import { PositionDialog } from "./position-dialog";
import { PositionGroupList } from "./position-group-list";

interface Props {
  churchId: number;
  canManage: boolean;
}

export function WorshipPositionsCard({ churchId, canManage }: Props) {
  const { t } = useTranslation();
  const { data } = useWorshipPositions(churchId);
  const { createPosition, updatePosition, deletePosition } =
    useWorshipSettingsMutations(churchId);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<WorshipPositionResource | null>(null);
  const [toDelete, setToDelete] = useState<WorshipPositionResource | null>(null);

  const grouped = useMemo(() => {
    const map = new Map<string, WorshipPositionResource[]>();
    for (const p of data?.data ?? []) {
      const key = p.attributes.group_name?.trim() || "__other__";
      map.set(key, [...(map.get(key) ?? []), p]);
    }
    return Array.from(map.entries()).sort(([a], [b]) =>
      a === "__other__" ? 1 : b === "__other__" ? -1 : a.localeCompare(b),
    );
  }, [data]);

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-2">
        <div>
          <CardTitle className="text-base">{t("worship.positions.title")}</CardTitle>
          <CardDescription>{t("worship.positions.description")}</CardDescription>
        </div>
        {canManage && (
          <Button size="sm" onClick={() => { setEditing(null); setDialogOpen(true); }}>
            <Plus className="mr-1.5 size-4" />
            {t("worship.positions.new")}
          </Button>
        )}
      </CardHeader>
      <CardContent>
        <PositionGroupList
          grouped={grouped}
          canManage={canManage}
          onEdit={(p) => { setEditing(p); setDialogOpen(true); }}
          onDelete={setToDelete}
        />
      </CardContent>
      <PositionDialog
        open={dialogOpen}
        position={editing}
        isSaving={createPosition.isPending || updatePosition.isPending}
        onClose={() => setDialogOpen(false)}
        onSave={async (payload) => {
          if (editing) await updatePosition.mutateAsync({ id: editing.id, payload });
          else await createPosition.mutateAsync(payload);
        }}
      />
      <AlertConfirm
        open={Boolean(toDelete)}
        title={t("worship.positions.delete_title")}
        message={t("worship.positions.delete_message")}
        confirmText={t("worship.common.delete")}
        cancelText={t("worship.common.cancel")}
        onCancel={() => setToDelete(null)}
        onConfirm={async () => {
          if (toDelete) await deletePosition.mutateAsync(toDelete.id);
          setToDelete(null);
        }}
      />
    </Card>
  );
}
