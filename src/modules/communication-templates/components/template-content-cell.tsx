"use client";

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { InfoIcon } from "lucide-react";

interface TemplateContentCellProps {
  name: string;
  content: string;
}

export function TemplateContentCell({ name, content }: TemplateContentCellProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <p className="max-w-[220px] truncate text-xs cursor-pointer font-mono text-muted-foreground hover:text-foreground transition-colors">
          {content}
        </p>
      </TooltipTrigger>
      <TooltipContent className="max-w-80 p-3 text-pretty">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-primary font-bold text-xs">
            <InfoIcon className="size-3.5" />
            <span>{name}</span>
          </div>
          <p className="max-h-60 overflow-y-auto text-xs font-mono bg-muted/40 p-2 rounded-lg border border-border/60 whitespace-pre-wrap">
            {content}
          </p>
        </div>
      </TooltipContent>
    </Tooltip>
  );
}

