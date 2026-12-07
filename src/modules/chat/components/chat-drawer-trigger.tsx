"use client";

import { MessageSquareIcon } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { Button } from "@/components/ui/button";

interface Props {
  totalUnreadCount: number;
}

export function ChatDrawerTrigger({ totalUnreadCount }: Props) {
  const { t } = useTranslation();

  return (
    <Button
      variant="ghost"
      size="icon"
      className="relative size-10 rounded-[10px] text-muted-foreground hover:text-foreground"
      title={t("chat.drawer.title_tooltip")}
      aria-label={t("chat.drawer.open_chat")}
    >
      <MessageSquareIcon className="size-5" />
      {totalUnreadCount > 0 ? (
        <span className="absolute -top-1 -right-1 flex min-w-4.5 h-4.5 px-1 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground shadow-xs ring-2 ring-background animate-in zoom-in-75">
          {totalUnreadCount > 99 ? "99+" : totalUnreadCount}
        </span>
      ) : null}
    </Button>
  );
}

