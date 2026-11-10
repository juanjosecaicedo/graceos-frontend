"use client";

import { memo } from "react";
import { Handle, Position, type Node, type NodeProps } from "@xyflow/react";
import { Building2, MapPin } from "lucide-react";
import type { ChurchTreeNodeData } from "../types";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { useTranslation } from "@/context/i18n-context";
import { STATUS_CONFIG, TYPE_CONFIG } from "./tree/treeNodeConfig";
import { ChurchTreeNodeFooter } from "./tree/ChurchTreeNodeFooter";

export type ChurchNodeProps = NodeProps<Node<ChurchTreeNodeData>>;

export const ChurchTreeNode = memo(({ data, selected, targetPosition, sourcePosition }: ChurchNodeProps) => {
  const { t } = useTranslation();

  const typeConfig = TYPE_CONFIG[data.type] || {
    key: "",
    icon: Building2,
    badgeClass: "bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/30",
  };
  const statusConfig = STATUS_CONFIG[data.status] || STATUS_CONFIG.active;

  const typeLabel = typeConfig.key ? t(typeConfig.key) : data.type || t("churches.types.church");
  const statusLabel = statusConfig.key ? t(statusConfig.key) : data.status;

  const IconComponent = typeConfig.icon;
  const accentColor = data.color || "#3B82F6";

  return (
    <div
      className={cn(
        "group relative w-[270px] rounded-xl border bg-card text-card-foreground shadow-sm transition-all duration-200 hover:shadow-md",
        selected ? "ring-2 ring-primary ring-offset-2 ring-offset-background shadow-lg scale-[1.02]" : "hover:border-primary/50"
      )}
    >
      <Handle
        type="target"
        position={targetPosition === "top" ? Position.Top : Position.Left}
        className="!w-3 !h-3 !bg-primary !border-2 !border-background shadow-md transition-transform duration-200 hover:scale-125"
      />
      <Handle
        type="source"
        position={sourcePosition === "bottom" ? Position.Bottom : Position.Right}
        className="!w-3 !h-3 !bg-primary !border-2 !border-background shadow-md transition-transform duration-200 hover:scale-125"
      />

      <div className="h-1.5 w-full rounded-t-xl transition-opacity group-hover:opacity-100" style={{ backgroundColor: accentColor }} />

      <div className="p-3.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <Badge variant="outline" className={cn("px-2 py-0.5 text-[11px] font-medium flex items-center gap-1.5 border", typeConfig.badgeClass)}>
            <IconComponent className="h-3 w-3 shrink-0" />
            <span className="truncate max-w-[120px]">{typeLabel}</span>
          </Badge>

          <div className="flex items-center gap-1.5" title={statusLabel}>
            <span className={cn("h-2 w-2 rounded-full", statusConfig.dotClass)} />
            <span className="text-[10px] text-muted-foreground capitalize font-medium">{statusLabel}</span>
          </div>
        </div>

        <div className="space-y-0.5">
          <h3 className="font-semibold text-sm leading-tight text-foreground line-clamp-2" title={data.name}>{data.name}</h3>
          {data.city && (
            <p className="text-xs text-muted-foreground flex items-center gap-1 truncate">
              <MapPin className="h-3 w-3 shrink-0 text-muted-foreground/70" />
              <span className="truncate">{data.city}</span>
            </p>
          )}
        </div>

        <ChurchTreeNodeFooter data={data} />
      </div>
    </div>
  );
});

ChurchTreeNode.displayName = "ChurchTreeNode";
