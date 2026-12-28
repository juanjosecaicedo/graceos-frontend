"use client";

import { CheckIcon } from "lucide-react";
import { cn } from "cn";
import UserAvatar from "@/components/user-avatar";
import type { ChatPollOption as Option } from "../types/poll";

interface Props {
  option: Option;
  mine: boolean;
  multiple: boolean;
  voters: number;
  onToggle: () => void;
}

/** Una opción: su marca, el texto, las caras de quienes votaron y su parte de los votos. */
export function ChatPollOption({ option, mine, multiple, voters, onToggle }: Props) {
  const count = option.votes.length;
  const share = voters ? Math.round((count / voters) * 100) : 0;

  return (
    <button
      type="button" role={multiple ? "checkbox" : "radio"} aria-checked={mine} onClick={onToggle}
      className="block w-full rounded-xl px-1.5 py-2 text-left transition-colors hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-primary"
    >
      <span className="flex items-center gap-2.5">
        <span aria-hidden="true" className={cn(
          "grid size-5 shrink-0 place-items-center border-2",
          multiple ? "rounded-md" : "rounded-full",
          mine ? "border-primary bg-primary/15 text-primary" : "border-muted-foreground/60",
        )}>
          {mine ? <CheckIcon className="size-3" strokeWidth={3.5} /> : null}
        </span>
        <span className="min-w-0 flex-1 wrap-anywhere">{option.text}</span>
        <span aria-hidden="true" className="flex -space-x-1.5">
          {option.votes.slice(-3).map((v) => (
            <UserAvatar key={`${v.type}-${v.id}`} name={v.name} avatar={v.avatar} color={v.color}
              className="size-5 ring-2 ring-muted" initialsClassName="text-[8px]" />
          ))}
        </span>
        <span className="min-w-4 text-right font-semibold tabular-nums">{count}</span>
      </span>
      <span aria-hidden="true" className="mt-1.5 ml-7.5 block h-1.5 overflow-hidden rounded-full bg-foreground/10">
        <span className={cn("block h-full rounded-full transition-[width] duration-300 motion-reduce:transition-none",
          mine ? "bg-primary" : "bg-muted-foreground/60")} style={{ width: `${share}%` }} />
      </span>
    </button>
  );
}
