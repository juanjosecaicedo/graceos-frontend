"use client";

// AI Elements · Message, without the code/math/mermaid Streamdown plugins (tables and text only).
import { memo, type ComponentProps, type HTMLAttributes } from "react";
import type { UIMessage } from "ai";
import { Streamdown } from "streamdown";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export type MessageProps = HTMLAttributes<HTMLDivElement> & { from: UIMessage["role"] };

export const Message = ({ className, from, ...props }: MessageProps) => (
  <div
    className={cn(
      "group flex w-full flex-col gap-2",
      from === "user" ? "is-user ml-auto max-w-[85%] items-end" : "is-assistant max-w-full",
      className
    )}
    {...props}
  />
);

export const MessageContent = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      "flex w-fit min-w-0 max-w-full flex-col gap-3 text-sm leading-relaxed",
      "group-[.is-user]:rounded-2xl group-[.is-user]:rounded-br-md group-[.is-user]:bg-primary/10 group-[.is-user]:px-4 group-[.is-user]:py-2.5",
      "group-[.is-assistant]:w-full",
      className
    )}
    {...props}
  />
);

export const MessageActions = ({ className, ...props }: ComponentProps<"div">) => (
  <TooltipProvider>
    <div className={cn("flex items-center gap-1", className)} {...props} />
  </TooltipProvider>
);

export type MessageActionProps = ComponentProps<typeof Button> & { label: string };

export const MessageAction = ({ label, variant = "ghost", size = "icon-sm", children, ...props }: MessageActionProps) => (
  <Tooltip>
    <TooltipTrigger asChild>
      <Button size={size} type="button" variant={variant} aria-label={label} {...props}>
        {children}
      </Button>
    </TooltipTrigger>
    <TooltipContent>{label}</TooltipContent>
  </Tooltip>
);

export type MessageResponseProps = ComponentProps<typeof Streamdown>;

export const MessageResponse = memo(
  ({ className, ...props }: MessageResponseProps) => (
    <Streamdown
      className={cn(
        "size-full [&>*:first-child]:mt-0 [&>*:last-child]:mb-0 [&_table]:text-[13px] [&_td]:tabular-nums [&_td:not(:first-child)]:whitespace-nowrap",
        className
      )}
      controls={false}
      {...props}
    />
  ),
  (prev, next) => prev.children === next.children && prev.isAnimating === next.isAnimating
);

MessageResponse.displayName = "MessageResponse";
