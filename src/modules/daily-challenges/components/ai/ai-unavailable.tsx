"use client";

import Link from "next/link";
import { SparklesIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { useTranslation } from "@/context/i18n-context";

/** Shown when AI is off or has no key: points the admin to Settings > AI. */
export function AiUnavailable() {
  const { t, locale } = useTranslation();

  return (
    <Empty className="border">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <SparklesIcon />
        </EmptyMedia>
        <EmptyTitle>{t("daily_challenges.ai.unavailable.title")}</EmptyTitle>
        <EmptyDescription>{t("daily_challenges.ai.unavailable.description")}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button asChild variant="outline">
          <Link href={`/${locale}/settings`}>{t("daily_challenges.ai.unavailable.action")}</Link>
        </Button>
      </EmptyContent>
    </Empty>
  );
}
