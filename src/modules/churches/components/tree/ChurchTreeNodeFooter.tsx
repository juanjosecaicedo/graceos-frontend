"use client";

import { ShieldCheck, User, Users } from "lucide-react";
import type { ChurchTreeNodeData } from "../../types";
import { useTranslation } from "@/context/i18n-context";

export function ChurchTreeNodeFooter({ data }: { data: ChurchTreeNodeData }) {
  const { t } = useTranslation();

  return (
    <div className="pt-2 border-t border-border/50 grid grid-cols-2 gap-2 text-xs">
      <div className="flex items-center gap-1.5 text-muted-foreground">
        <div className="p-1 rounded bg-muted/60 text-foreground/80">
          <Users className="h-3.5 w-3.5" />
        </div>
        <div>
          <p className="text-[10px] leading-none text-muted-foreground/70 font-medium">{t("churches.tree.drawer.members")}</p>
          <p className="font-bold text-xs text-foreground">{data.total_members ?? 0}</p>
        </div>
      </div>

      {data.district?.name ? (
        <div className="flex items-center gap-1.5 text-muted-foreground min-w-0">
          <div className="p-1 rounded bg-muted/60 text-foreground/80 shrink-0">
            <ShieldCheck className="h-3.5 w-3.5" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] leading-none text-muted-foreground/70 font-medium truncate">{t("churches.tree.drawer.district")}</p>
            <p className="font-semibold text-xs text-foreground truncate" title={data.district.name}>{data.district.name}</p>
          </div>
        </div>
      ) : data.responsible?.name ? (
        <div className="flex items-center gap-1.5 text-muted-foreground min-w-0">
          <div className="p-1 rounded bg-muted/60 text-foreground/80 shrink-0">
            <User className="h-3.5 w-3.5" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] leading-none text-muted-foreground/70 font-medium truncate">{t("churches.tree.drawer.responsible")}</p>
            <p className="font-semibold text-xs text-foreground truncate" title={data.responsible.name}>{data.responsible.name}</p>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-1 text-muted-foreground/60 text-[11px] italic">{t("churches.tree.no_district")}</div>
      )}
    </div>
  );
}
