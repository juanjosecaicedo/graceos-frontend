"use client";

import { SparklesIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DrawerClose, DrawerDescription, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { useTranslation } from "@/context/i18n-context";

export function AiGeneratorHeader() {
  const { t } = useTranslation();

  return (
    <DrawerHeader className="flex-row items-start gap-3 border-b px-4 py-4 sm:px-8 md:gap-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary" aria-hidden="true">
        <SparklesIcon className="size-5" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1 text-left">
        <DrawerTitle className="text-base">{t("daily_challenges.ai.title")}</DrawerTitle>
        <DrawerDescription className="text-pretty">{t("daily_challenges.ai.description")}</DrawerDescription>
      </div>
      <DrawerClose render={<Button variant="ghost" size="icon" aria-label={t("daily_challenges.ai.close")} />}>
        <XIcon />
      </DrawerClose>
    </DrawerHeader>
  );
}
