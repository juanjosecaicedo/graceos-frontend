"use client";

// AI Elements · PromptInput, reduced to text input + submit/stop (no attachments).
import type { ChatStatus } from "ai";
import { ArrowUpIcon, SquareIcon } from "lucide-react";
import type { ComponentProps, FormEvent, KeyboardEvent } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export type PromptInputProps = Omit<ComponentProps<"form">, "onSubmit"> & { onSubmit: (text: string) => void };

export const PromptInput = ({ className, onSubmit, ...props }: PromptInputProps) => (
  <form
    className={cn(
      "flex w-full flex-col gap-1.5 rounded-2xl border bg-background px-3 pt-2.5 pb-2 shadow-xs focus-within:ring-2 focus-within:ring-ring/40",
      className
    )}
    onSubmit={(event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const field = event.currentTarget.elements.namedItem("message") as HTMLTextAreaElement | null;
      const text = field?.value.trim() ?? "";
      if (!text) return;
      onSubmit(text);
      if (field) field.value = "";
    }}
    {...props}
  />
);

/** Enter sends, Shift+Enter adds a line. */
export const PromptInputTextarea = ({ className, onKeyDown, ...props }: ComponentProps<typeof Textarea>) => (
  <Textarea
    name="message"
    rows={2}
    className={cn("max-h-40 min-h-0 resize-none border-0 bg-transparent p-0 text-sm shadow-none focus-visible:ring-0 dark:bg-transparent", className)}
    onKeyDown={(event: KeyboardEvent<HTMLTextAreaElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented || event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }}
    {...props}
  />
);

export const PromptInputFooter = ({ className, ...props }: ComponentProps<"div">) => (
  <div className={cn("flex items-center gap-2", className)} {...props} />
);

export type PromptInputSubmitProps = ComponentProps<typeof Button> & {
  status: ChatStatus;
  sendLabel: string;
  stopLabel: string;
  onStop?: () => void;
};

/** Send while idle; stop while the answer streams. */
export const PromptInputSubmit = ({ status, sendLabel, stopLabel, onStop, className, ...props }: PromptInputSubmitProps) => {
  const busy = status === "submitted" || status === "streaming";

  return (
    <Button
      type={busy ? "button" : "submit"}
      size="icon"
      className={cn("ml-auto size-8 rounded-lg", className)}
      aria-label={busy ? stopLabel : sendLabel}
      onClick={busy ? onStop : undefined}
      {...props}
    >
      {status === "submitted" ? <Spinner /> : busy ? <SquareIcon className="size-3.5 fill-current" /> : <ArrowUpIcon className="size-4" />}
    </Button>
  );
};
