"use client";

import { useState } from "react";
import { Folder, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/context/i18n-context";
import { useStorage } from "../../context/storage-context";
import { useFolderTree } from "../../hooks/useFolderQueries";
import { blockedFolderIds } from "../../utils/tree";
import { plural } from "../../utils/plural";

const ROOT = "root";

export function MoveDialog() {
  const { t } = useTranslation();
  const { dialogs, mutations, selection } = useStorage();
  const items = dialogs.of("move")?.items ?? [];
  const { data } = useFolderTree({ enabled: items.length > 0 });
  const [target, setTarget] = useState<string | null>(null);
  const nodes = data?.data ?? [];
  const blocked = blockedFolderIds(nodes, items.filter((i) => i.type === "folder").map((i) => i.id));
  const label = items.length === 1 ? `“${items[0].name}”` : plural(t, "storage_manager.selection.count", items.length);

  const close = () => {
    setTarget(null);
    dialogs.close();
  };
  const submit = () =>
    target &&
    mutations.move.mutate(
      { items, target: target === ROOT ? null : Number(target) },
      { onSuccess: () => { selection.clear(); close(); } }
    );

  const option = (value: string, name: string, level: number, color?: string | null) => (
    <button
      key={value}
      type="button"
      role="radio"
      aria-checked={target === value}
      disabled={blocked.has(value)}
      onClick={() => setTarget(value)}
      style={{ paddingLeft: 8 + level * 16 }}
      className={cn("flex min-h-9 w-full items-center gap-2 rounded-md pr-2 text-left text-sm hover:bg-muted disabled:opacity-40", target === value && "bg-primary/10 font-medium text-primary")}
    >
      {value === ROOT ? <Home className="size-4 text-muted-foreground" /> : <Folder className="size-4" style={{ color: color || "#3b82f6" }} />}
      <span className="truncate">{name}</span>
    </button>
  );

  return (
    <Dialog open={items.length > 0} onOpenChange={(o) => !o && close()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("storage_manager.move_title", { name: label })}</DialogTitle>
          <DialogDescription>{t("storage_manager.move_desc")}</DialogDescription>
        </DialogHeader>
        <div role="radiogroup" aria-label={t("storage_manager.folders")} className="flex max-h-72 flex-col gap-0.5 overflow-y-auto rounded-lg border p-1.5">
          {option(ROOT, t("storage_manager.all_files"), 0)}
          {nodes.map((n) => option(n.value, n.label, n.level + 1, n.color))}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={close}>{t("storage_manager.cancel")}</Button>
          <Button onClick={submit} disabled={!target || mutations.move.isPending}>{t("storage_manager.move_here")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
