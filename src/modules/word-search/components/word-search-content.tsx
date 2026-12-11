"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { WordSearchKpis } from "./summary/word-search-kpis";
import { ThemesTable } from "./themes/themes-table";
import { WorldsTable } from "./worlds/worlds-table";

/** The module's home: figures, the worlds in play order and the theme bank. */
export default function WordSearchContent() {
  const { t, locale } = useTranslation();

  return (
    <div className="flex flex-col gap-6">
      <WordSearchKpis />
      <Tabs defaultValue="worlds">
        <TabsList>
          <TabsTrigger value="worlds">{t("word_search.tabs.worlds")}</TabsTrigger>
          <TabsTrigger value="themes">{t("word_search.tabs.themes")}</TabsTrigger>
        </TabsList>
        <TabsContent value="worlds" className="flex flex-col gap-3">
          <WorldsTable />
        </TabsContent>
        <TabsContent value="themes" className="flex flex-col gap-3">
          <p className="text-sm text-muted-foreground">{t("word_search.themes.description")}</p>
          <PermissionGuard permissions={[PERMISSIONS.WORD_SEARCH.MANAGE]}>
            <Button asChild size="sm" variant="outline" className="self-start">
              <Link href={`/${locale}/word-search/themes/create`}>
                <Plus data-icon="inline-start" />
                {t("word_search.themes.new_button")}
              </Link>
            </Button>
          </PermissionGuard>
          <ThemesTable />
        </TabsContent>
      </Tabs>
    </div>
  );
}
