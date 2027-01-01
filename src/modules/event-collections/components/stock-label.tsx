"use client";

import { useTranslation } from "@/context/i18n-context";
import { cn } from "@/lib/utils";
import type { ItemAttributes } from "../types/inventory";

export function StockLabel({ item, className }: { item: ItemAttributes; className?: string }) {
  const { t } = useTranslation();
  const { available_stock: count, is_out_of_stock, is_low_stock } = item;

  return (
    <span className={cn("tabular-nums", className, is_out_of_stock && "font-semibold text-destructive", is_low_stock && "font-semibold text-amber-700 dark:text-amber-400")}>
      {is_out_of_stock ? t("eventCollections.stock.sold_out") : count === 1 ? t("eventCollections.stock.left_one") : t("eventCollections.stock.left_many", { count })}
    </span>
  );
}
