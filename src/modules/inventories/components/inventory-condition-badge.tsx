import { Badge } from "@/components/ui/badge";
import { InventoryCondition } from "../types";

export const getConditionBadge = (
  condition: InventoryCondition | string,
  t: (key: string) => string,
) => {
  const styles: Record<string, { labelKey: string; className: string }> = {
    new: { labelKey: "inventories.conditions.new", className: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20" },
    good: { labelKey: "inventories.conditions.good", className: "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20" },
    used: { labelKey: "inventories.conditions.used", className: "bg-slate-500/10 text-slate-700 dark:text-slate-400 border-slate-500/20" },
    repaired: { labelKey: "inventories.conditions.repaired", className: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20" },
    damaged: { labelKey: "inventories.conditions.damaged", className: "bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-500/20" },
    out_of_service: { labelKey: "inventories.conditions.out_of_service", className: "bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/20" },
  };

  const style = styles[condition];
  if (!style) return <Badge variant="outline">{condition}</Badge>;

  return <Badge variant="outline" className={style.className}>{t(style.labelKey)}</Badge>;
};

