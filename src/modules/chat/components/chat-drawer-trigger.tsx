"use client";

import type * as React from "react";
import { MessageSquareIcon } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { Button } from "@/components/ui/button";

interface Props extends React.ComponentProps<typeof Button> {
  totalUnreadCount: number;
}

export function ChatDrawerTrigger({ totalUnreadCount, ...props }: Props) {
  const { t } = useTranslation();

  // SheetTrigger (asChild) entrega aquí su onClick y su ref.
  return (
    <Button
      {...props}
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

