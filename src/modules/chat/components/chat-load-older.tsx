"use client";

import { Loader2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";

export function ChatLoadOlder({ isLoading, onLoad }: { isLoading?: boolean; onLoad: () => void }) {
  const { t } = useTranslation();

  return (
    <div className="mb-2 flex justify-center">
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onLoad}
        disabled={isLoading}
        className="rounded-full text-muted-foreground hover:text-foreground"
      >
        {isLoading ? <Loader2Icon className="size-3.5 animate-spin" aria-hidden="true" /> : null}
        {isLoading ? t("chat.messages.loading_older") : t("chat.messages.load_older")}
      </Button>
    </div>
  );
}
