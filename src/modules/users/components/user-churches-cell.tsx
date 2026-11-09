"use client";

import { Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { UserResource } from "@/modules/users/types";

interface Props {
  user: UserResource;
  onAssignChurches: (user: UserResource, churchIds: number[]) => void;
  allChurchesText: string;
  assignChurchesText: string;
}

export function UserChurchesCell({
  user,
  onAssignChurches,
  allChurchesText,
  assignChurchesText,
}: Props) {
  const { is_system } = user.attributes;
  if (is_system) {
    return (
      <Badge variant="secondary" className="text-[11px] font-mono bg-primary/10 text-primary border-primary/20">
        {allChurchesText}
      </Badge>
    );
  }

  const churches = user.attributes.user_churches ?? [];
  const visible = churches.slice(0, 1);
  const remaining = churches.length - 1;
  const churchIds = churches.map((c) => c.attributes.church_id);

  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      {visible.map((uc, k) => (
        <Badge key={k} variant="outline" className="text-[11px] bg-muted/40 border-border">
          {uc?.attributes.church?.data?.attributes?.name}
        </Badge>
      ))}
      {remaining > 0 && (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Badge
                variant="outline"
                className="cursor-pointer text-[10px] font-mono bg-muted/60 hover:bg-muted"
                onClick={() => onAssignChurches(user, churchIds)}
              >
                +{remaining}
              </Badge>
            </TooltipTrigger>
            <TooltipContent>
              <div className="flex flex-col gap-0.5 text-xs">
                {churches.slice(1).map((c, i) => (
                  <p key={i}>{c?.attributes.church?.data?.attributes?.name}</p>
                ))}
              </div>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      )}
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon-xs"
              className="size-6 text-muted-foreground hover:text-primary"
              onClick={() => onAssignChurches(user, churchIds)}
            >
              <Plus className="size-3.5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent><p>{assignChurchesText}</p></TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  );
}

