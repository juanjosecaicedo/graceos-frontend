"use client";

import { SearchIcon, SquarePenIcon } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ConversationView } from "../utils/conversation-filter";

interface Props {
  filter: string;
  onFilterChange: (val: string) => void;
  view: ConversationView;
  onViewChange: (view: ConversationView) => void;
  hasTeams: boolean;
  onNewChat: () => void;
}

export function ConversationListHeader({
  filter, onFilterChange, view, onViewChange, hasTeams, onNewChat,
}: Props) {
  const { t } = useTranslation();
  const tabs: { label: string; value: ConversationView }[] = [
    { label: t("chat.list.all"), value: "all" },
    { label: t("chat.list.unread"), value: "unread" },
    ...(hasTeams ? [{ label: t("chat.list.teams"), value: "teams" as const }] : []),
  ];

  return (
    <div className="px-3.5 pt-3 pb-2.5">
      <div className="flex items-center justify-between pl-1">
        <h1 className="text-xl font-bold tracking-tight text-foreground">{t("chat.list.title")}</h1>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          onClick={onNewChat}
          title={t("chat.modal.title")}
          aria-label={t("chat.modal.title")}
          className="size-11 text-primary hover:text-primary"
        >
          <SquarePenIcon className="size-5" aria-hidden="true" />
        </Button>
      </div>

      <div className="relative mt-1.5">
        <SearchIcon className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <Input
          value={filter}
          onChange={(e) => onFilterChange(e.target.value)}
          placeholder={t("chat.list.search_placeholder")}
          aria-label={t("chat.list.search_placeholder")}
          className="h-10 rounded-[10px] border-transparent bg-muted pl-9 shadow-none"
        />
      </div>

      <div className="mt-2.5 flex gap-1.5">
        {tabs.map(({ label, value }) => (
          <Button
            key={value}
            type="button"
            size="sm"
            variant={view === value ? "default" : "secondary"}
            aria-pressed={view === value}
            onClick={() => onViewChange(value)}
            className={`h-8 rounded-full px-3 ${view === value ? "bg-foreground text-background hover:bg-foreground/85" : ""}`}
          >
            {label}
          </Button>
        ))}
      </div>
    </div>
  );
}
