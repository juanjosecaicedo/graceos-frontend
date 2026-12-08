"use client";

import { useState } from "react";
import { ChevronRight, Folder, Home } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/context/i18n-context";
import { useFolderTree } from "../../hooks/useFolderQueries";
import { useStorage } from "../../context/storage-context";
import { isGlobalView } from "../../types/view";
import type { FolderTreFlat } from "../../types/folders";

const hasChildren = (nodes: FolderTreFlat[], index: number) => nodes[index + 1]?.level > nodes[index].level;

/** Every folder at any depth; branches on the open folder's path start expanded. */
export function FolderTree() {
  const { t } = useTranslation();
  const { view, nav, path } = useStorage();
  const { data } = useFolderTree();
  const nodes = data?.data ?? [];
  const [collapsed, setCollapsed] = useState<string[]>([]);
  const onPath = new Set(path.segments.map((s) => s.id));
  const active = (id: string | null) => !isGlobalView(view) && view.folder_id === id;

  const visible: number[] = [];
  let hiddenBelow: number | null = null;
  nodes.forEach((node, i) => {
    if (hiddenBelow !== null && node.level > hiddenBelow) return;
    hiddenBelow = null;
    visible.push(i);
    if (collapsed.includes(node.value) && !onPath.has(node.value)) hiddenBelow = node.level;
  });

  const rowClass = (on: boolean) =>
    cn("flex min-h-9 flex-1 items-center gap-2 rounded-md pr-2 text-left text-sm hover:bg-muted", on && "bg-primary/10 font-semibold text-primary");

  return (
    <nav aria-label={t("storage_manager.folders")} className="flex flex-col gap-0.5">
      <button type="button" onClick={() => nav.openFolder(null)} aria-current={active(null) ? "page" : undefined} className={cn(rowClass(active(null)), "pl-2")}>
        <Home className="size-4 shrink-0 text-muted-foreground" aria-hidden />
        {t("storage_manager.all_files")}
      </button>
      {visible.map((i) => {
        const node = nodes[i];
        const branch = hasChildren(nodes, i);
        const open = !collapsed.includes(node.value) || onPath.has(node.value);
        return (
          <div key={node.value} className="flex items-center" style={{ paddingLeft: node.level * 14 }}>
            <button
              type="button"
              onClick={() => setCollapsed(open ? [...collapsed, node.value] : collapsed.filter((v) => v !== node.value))}
              className={cn("flex size-6 shrink-0 items-center justify-center rounded text-muted-foreground hover:bg-muted", !branch && "invisible")}
              aria-label={t(open ? "storage_manager.collapse" : "storage_manager.expand", { name: node.label })}
              aria-expanded={branch ? open : undefined}
              tabIndex={branch ? 0 : -1}
            >
              <ChevronRight className={cn("size-3.5 transition-transform", open && "rotate-90")} />
            </button>
            <button type="button" onClick={() => nav.openFolder(node.value)} aria-current={active(node.value) ? "page" : undefined} className={cn(rowClass(active(node.value)), "pl-1")}>
              <Folder className="size-4 shrink-0" style={{ color: node.color || "#3b82f6" }} aria-hidden />
              <span className="truncate">{node.label}</span>
            </button>
          </div>
        );
      })}
    </nav>
  );
}
