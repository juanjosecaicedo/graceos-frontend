"use client";

import { TrophyIcon } from "lucide-react";
import { ColorDot } from "@/components/ui/color-dot";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { TFunction } from "@/context/i18n-context";
import type { ChurchResource } from "@/modules/churches/types";

interface Props {
  church: ChurchResource;
  t: TFunction;
}

export function ChurchNameCell({ church, t }: Props) {
  const { name, foundation_date, color, meta_data } = church.attributes;

  const content = (
    <div className="flex items-center gap-2">
      <ColorDot color={color} />
      <div>
        <div className="font-semibold flex items-center gap-1.5">
          <div>{name}</div>
          {meta_data?.has_most_members && <TrophyIcon className="h-4 w-4 text-yellow-500" />}
        </div>
        {foundation_date && (
          <div className="text-xs text-muted-foreground">
            {t("churches.table.founded")}: {new Date(foundation_date).toLocaleDateString()}
          </div>
        )}
      </div>
    </div>
  );

  if (meta_data?.has_most_members) {
    return (
      <Tooltip>
        <TooltipTrigger>{content}</TooltipTrigger>
        <TooltipContent><p>{t("churches.table.columns.has_most_members")}</p></TooltipContent>
      </Tooltip>
    );
  }

  return content;
}
