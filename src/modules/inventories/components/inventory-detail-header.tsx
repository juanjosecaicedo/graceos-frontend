"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Building2, MapPin, Pencil, QrCode, Wrench } from "lucide-react";
import { InventoryAttributes } from "../types";
import { getConditionBadge } from "./inventory-condition-badge";

interface Props {
  inventoryId: string | number;
  attr: InventoryAttributes;
  churchName: string;
  onOpenQr: () => void;
  onOpenCreateMaintenance: () => void;
  locale: string;
  t: (key: string) => string;
}

export function InventoryDetailHeader({
  inventoryId, attr, churchName, onOpenQr, onOpenCreateMaintenance, locale, t,
}: Props) {
  return (
    <div className="flex flex-col gap-4 pb-4 border-b">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" className="size-8" asChild>
          <Link href={`/${locale}/inventory`}>
            <ArrowLeft className="size-4" />
          </Link>
        </Button>
        <span className="text-xs text-muted-foreground">{t("inventories.detail.breadcrumb")}</span>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">{attr.name}</h1>
            <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-muted text-muted-foreground border">
              {attr.code}
            </span>
            {getConditionBadge(attr.condition, t)}
          </div>
          <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
            <span className="flex items-center gap-1">
              <Building2 className="size-3.5 text-primary" />{churchName}
            </span>
            <span className="flex items-center gap-1">
              <MapPin className="size-3.5" />{attr.location}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="outline" size="sm" onClick={onOpenQr} className="gap-1.5 text-xs">
            <QrCode className="size-3.5" />{t("inventories.detail.qr_button")}
          </Button>
          <Button variant="outline" size="sm" onClick={onOpenCreateMaintenance} className="gap-1.5 text-xs">
            <Wrench className="size-3.5" />{t("inventories.detail.maintenance_button")}
          </Button>
          <Button variant="default" size="sm" asChild className="gap-1.5 text-xs">
            <Link href={`/${locale}/inventory/${inventoryId}/edit`}>
              <Pencil className="size-3.5" />{t("common.edit")}
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
