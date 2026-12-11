"use client";

import Link from "next/link";
import { Plus, Sparkles } from "lucide-react";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import WordSearchContent from "@/modules/word-search/components/word-search-content";
import { LayoutPage } from "../layoutPage";

export default function WordSearchPageContent() {
  const { t, locale } = useTranslation();

  return (
    <LayoutPage
      title={t("word_search.title")}
      description={t("word_search.description")}
      permission_view={PERMISSIONS.WORD_SEARCH.VIEW}
      breadcrumbs={[{ label: t("word_search.breadcrumb"), href: "/word-search" }]}
      toolbar={
        <PermissionGuard permissions={[PERMISSIONS.WORD_SEARCH.MANAGE]}>
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline">
              <Link href={`/${locale}/word-search/ai`}>
                <Sparkles data-icon="inline-start" />
                {t("word_search.ai.button")}
              </Link>
            </Button>
            <Button asChild>
              <Link href={`/${locale}/word-search/worlds/create`}>
                <Plus data-icon="inline-start" />
                {t("word_search.worlds.new_button")}
              </Link>
            </Button>
          </div>
        </PermissionGuard>
      }
    >
      <WordSearchContent />
    </LayoutPage>
  );
}
