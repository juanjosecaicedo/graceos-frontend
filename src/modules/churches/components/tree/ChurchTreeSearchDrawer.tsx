"use client";

import { ChevronRight } from "lucide-react";
import type { Node } from "@xyflow/react";
import type { ChurchTreeNodeData } from "../../types";
import { useTranslation } from "@/context/i18n-context";

interface Props {
  searchQuery: string;
  nodes: Node<ChurchTreeNodeData>[];
  onSelectNode: (nodeId: string) => void;
}

export function ChurchTreeSearchDrawer({ searchQuery, nodes, onSelectNode }: Props) {
  const { t } = useTranslation();
  if (!searchQuery) return null;

  const visibleNodes = nodes.filter((n) => !n.hidden);

  return (
    <div className="absolute top-16 left-3 z-10 max-h-60 w-80 overflow-y-auto rounded-xl border bg-background/95 p-2 shadow-xl backdrop-blur">
      <p className="px-2 py-1 text-[11px] font-semibold text-muted-foreground">{t("churches.tree.search_results")}</p>
      {visibleNodes.length === 0 ? (
        <p className="px-2 py-3 text-xs text-muted-foreground text-center">{t("churches.tree.no_results")}</p>
      ) : (
        visibleNodes.slice(0, 8).map((n) => (
          <button
            key={n.id}
            onClick={() => onSelectNode(n.id)}
            className="w-full text-left p-2 rounded-lg hover:bg-muted transition-colors flex items-center justify-between text-xs cursor-pointer"
          >
            <div className="truncate">
              <p className="font-medium truncate">{n.data.name}</p>
              <p className="text-[10px] text-muted-foreground">{n.data.city || t("churches.tree.no_city")}</p>
            </div>
            <ChevronRight className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
          </button>
        ))
      )}
    </div>
  );
}
