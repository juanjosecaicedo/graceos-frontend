"use client";

import { ChevronRight } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { StationFamily } from "../../types";

/** One family in the search results; the whole row is the tap target. */
export function StationFamilyResult({ family, onSelect }: { family: StationFamily; onSelect: () => void }) {
  const { t } = useTranslation();
  const guardians = family.guardians.map((g) => g.full_name).join(", ");
  const kids = family.children.map((c) => c.first_name).join(", ");

  return (
    <li>
      <button
        type="button"
        onClick={onSelect}
        className="flex min-h-14 w-full items-center justify-between gap-3 rounded-lg border p-3 text-left transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <div className="min-w-0">
          <p className="font-medium">{family.family.name}</p>
          <p className="truncate text-sm text-muted-foreground">{guardians}</p>
          <p className="truncate text-xs text-muted-foreground">
            {kids ? t("kids_checkin.station.children_list", { names: kids }) : t("kids_checkin.station.no_children")}
          </p>
        </div>
        <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      </button>
    </li>
  );
}
