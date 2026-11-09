"use client";

import { SearchIcon, MessageSquarePlusIcon } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Props {
  filter: string;
  onFilterChange: (val: string) => void;
  onNewChat: () => void;
}

export function ConversationListHeader({ filter, onFilterChange, onNewChat }: Props) {
  const { t } = useTranslation();

  return (
    <>
      <div className="flex items-center justify-between p-3 border-b border-border/60">
        <h2 className="text-base font-semibold tracking-tight text-foreground">
          {t("chat.list.title")}
        </h2>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={onNewChat}
          className="gap-1.5 h-8 text-xs font-medium rounded-full shadow-2xs"
        >
          <MessageSquarePlusIcon className="size-4 text-primary" />
          <span>{t("chat.list.new_chat")}</span>
        </Button>
      </div>

      <div className="p-3 pb-2">
        <div className="relative">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            value={filter}
            onChange={(e) => onFilterChange(e.target.value)}
            placeholder={t("chat.list.search_placeholder")}
            className="pl-9 h-9 text-xs bg-muted/40 rounded-xl"
          />
        </div>
      </div>
    </>
  );
}

