"use client";

import { useTranslation } from "@/context/i18n-context";
import UserAvatar from "@/components/user-avatar";
import { cn } from "cn";
import { UsersIcon } from "lucide-react";
import type { MentionablePerson } from "../types";

interface ChatMentionListProps {
  people: MentionablePerson[];
  active: number;
  onHover: (index: number) => void;
  onPick: (person: MentionablePerson) => void;
}

/** La lista que se abre sobre el campo al escribir @, como en WhatsApp. */
export function ChatMentionList({ people, active, onHover, onPick }: ChatMentionListProps) {
  const { t } = useTranslation();
  return (
    <div
      id="chat-mention-list"
      role="listbox"
      aria-label={t("chat.mention.list")}
      className="absolute inset-x-0 bottom-full z-20 mb-2 max-h-72 overflow-y-auto rounded-2xl border border-border bg-popover p-1 shadow-lg"
    >
      {people.map((person, index) => (
        <button
          key={`${person.type}-${person.id}`}
          id={`chat-mention-${index}`}
          type="button"
          role="option"
          aria-selected={index === active}
          // Sin robar el foco del campo: el cursor sigue donde se escribe.
          onMouseDown={(e) => e.preventDefault()}
          onMouseEnter={() => onHover(index)}
          onClick={() => onPick(person)}
          className={cn(
            "flex min-h-11 w-full items-center gap-3 rounded-xl px-2.5 py-1.5 text-left text-sm",
            index === active ? "bg-accent text-accent-foreground" : "hover:bg-accent/60",
          )}
        >
          {person.type === "all" ? (
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              <UsersIcon className="size-4" aria-hidden />
            </span>
          ) : (
            <UserAvatar name={person.name} avatar={person.avatar} color={person.color} className="size-8" />
          )}
          <span className="min-w-0 truncate">
            <span className="font-medium">{person.type === "all" ? `@${person.name}` : person.name}</span>
            {person.type === "all" ? <span className="block text-xs text-muted-foreground">{t("chat.mention.all_hint")}</span> : null}
          </span>
        </button>
      ))}
    </div>
  );
}
