"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTranslation } from "@/context/i18n-context";
import { useTableUrlState } from "@/hooks/use-table-url-state";
import { useSeriesLibrary } from "../hooks/useSeriesLibrary";
import { useSermonLibrary } from "../hooks/useSermonLibrary";
import { SermonsTab } from "./list/sermons-tab";
import { NewRecordButton } from "./new-record-button";
import { SeriesTab } from "./series/series-tab";

const TABS = ["sermons", "series"] as const;
const SCHEMA = {
  tab: { type: "string", defaultValue: "sermons", allowedValues: TABS },
  status: { type: "string" },
  series: { type: "string" },
} as const;

export function LibraryContent() {
  const { t } = useTranslation();
  const { filters: { tab }, resetFilters } = useTableUrlState({ schema: SCHEMA });
  const isSeries = tab === "series";
  const sermons = useSermonLibrary();
  const series = useSeriesLibrary(isSeries);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 text-sm">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tight">{t("sermons.title")}</h1>
        {/* Sin registros, la pestaña ya invita a crear el primero. */}
        {!(isSeries ? series : sermons).isEmpty && <NewRecordButton isSeries={isSeries} />}
      </header>
      {/* Cada pestaña empieza sin los filtros ni la página de la otra. */}
      <Tabs value={tab} onValueChange={(next) => resetFilters({ tab: next })} className="gap-5">
        <div className="border-b">
          <TabsList variant="line" className="h-11! gap-4 p-0">
            {TABS.map((value) => (
              <TabsTrigger key={value} value={value} className="px-1 font-semibold after:bottom-0! after:bg-primary">
                {t(`sermons.tabs.${value}`)}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        <TabsContent value="sermons"><SermonsTab /></TabsContent>
        <TabsContent value="series"><SeriesTab /></TabsContent>
      </Tabs>
    </div>
  );
}
