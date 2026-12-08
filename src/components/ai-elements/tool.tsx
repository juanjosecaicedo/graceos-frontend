"use client";

// AI Elements · Tool. Status labels and section titles come from the caller (i18n).
import type { ComponentProps, ReactNode } from "react";
import type { DynamicToolUIPart, ToolUIPart } from "ai";
import { CheckCircleIcon, ChevronDownIcon, CircleIcon, ClockIcon, WrenchIcon, XCircleIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";

export type ToolPart = ToolUIPart | DynamicToolUIPart;
export type ToolState = ToolPart["state"];

const statusIcons: Record<ToolState, ReactNode> = {
  "approval-requested": <ClockIcon className="size-3.5 text-amber-600" />,
  "approval-responded": <CheckCircleIcon className="size-3.5 text-blue-600" />,
  "input-available": <ClockIcon className="size-3.5 animate-pulse" />,
  "input-streaming": <CircleIcon className="size-3.5" />,
  "output-available": <CheckCircleIcon className="size-3.5 text-primary" />,
  "output-denied": <XCircleIcon className="size-3.5 text-amber-600" />,
  "output-error": <XCircleIcon className="size-3.5 text-destructive" />,
};

export const Tool = ({ className, ...props }: ComponentProps<typeof Collapsible>) => (
  <Collapsible className={cn("group not-prose w-full overflow-hidden rounded-xl border", className)} {...props} />
);

export type ToolHeaderProps = { title: string; state: ToolState; statusLabel: string; className?: string };

export const ToolHeader = ({ className, title, state, statusLabel }: ToolHeaderProps) => (
  <CollapsibleTrigger className={cn("flex w-full items-center gap-2 bg-muted/30 px-3 py-2 text-left hover:bg-muted/60", className)}>
    <WrenchIcon className="size-3.5 shrink-0 text-muted-foreground" />
    <span className="min-w-0 flex-1 truncate text-xs font-medium">{title}</span>
    <Badge className="gap-1 rounded-full text-[11px] font-medium" variant="secondary">
      {statusIcons[state]}
      {statusLabel}
    </Badge>
    <ChevronDownIcon className="size-3.5 text-muted-foreground transition-transform group-data-[state=open]:rotate-180" />
  </CollapsibleTrigger>
);

export const ToolContent = ({ className, ...props }: ComponentProps<typeof CollapsibleContent>) => (
  <CollapsibleContent className={cn("space-y-3 border-t p-3 text-xs", className)} {...props} />
);

export type ToolSectionProps = ComponentProps<"div"> & { title: string; value: unknown; tone?: "default" | "error" };

/** Parameters or result of a tool call, as formatted JSON. */
export const ToolSection = ({ title, value, tone = "default", className, ...props }: ToolSectionProps) => (
  <div className={cn("space-y-1.5", className)} {...props}>
    <h4 className="font-medium uppercase tracking-wide text-muted-foreground">{title}</h4>
    <pre
      className={cn(
        "max-h-56 overflow-auto rounded-md p-2.5 font-mono text-[11px] leading-relaxed whitespace-pre-wrap break-words",
        tone === "error" ? "bg-destructive/10 text-destructive" : "bg-muted/50"
      )}
      style={{ fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" }}
    >
      {typeof value === "string" ? value : JSON.stringify(value, null, 2)}
    </pre>
  </div>
);
