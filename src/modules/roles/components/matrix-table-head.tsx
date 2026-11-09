"use client";

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useTranslation } from "@/context/i18n-context";
import type { PermissionMatrixRole } from "@/types/permissions";

interface TableHeadProps {
  roles: PermissionMatrixRole[];
}

export function MatrixTableHead({ roles }: TableHeadProps) {
  const { t } = useTranslation();

  return (
    <thead className="sticky top-0 bg-background/95 backdrop-blur-md z-30 shadow-2xs">
      <tr className="border-b border-border">
        <th className="h-11 px-4 text-left align-middle font-semibold text-xs text-muted-foreground sticky left-0 z-40 bg-background border-r border-border min-w-[260px]">
          {t("roles.matrix.permission_column")}
        </th>
        {roles.map((r) => (
          <th
            key={r.id}
            className="h-11 px-3 align-middle font-semibold text-xs text-foreground text-center min-w-[130px] bg-background border-r border-border/50 last:border-r-0"
          >
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <span className="truncate max-w-[120px] inline-block cursor-help hover:text-primary transition-colors">
                    {r.name}
                  </span>
                </TooltipTrigger>
                <TooltipContent side="top" className="font-semibold text-xs">
                  {r.name}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </th>
        ))}
      </tr>
    </thead>
  );
}
