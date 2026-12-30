"use client";

import Link from "next/link";
import { ScanLine } from "lucide-react";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTranslation } from "@/context/i18n-context";
import { useTableUrlState } from "@/hooks/use-table-url-state";
import { PERMISSIONS } from "@/lib/permissions";
import { GatheringsTab } from "./gatherings/gatherings-tab";
import { PeopleTab } from "./people/people-tab";

const TABS = ["gatherings", "people"] as const;
const SCHEMA = { tab: { type: "string", defaultValue: "gatherings", allowedValues: TABS } } as const;
const ACTION = "h-11 flex-1 px-4 sm:h-10 sm:flex-none";

export function AttendanceContent() {
  const { t, locale } = useTranslation();
  const { filters, setFilter } = useTableUrlState({ schema: SCHEMA });

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 text-sm">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tight">{t("attendance.page.title")}</h1>
        <PermissionGuard permissions={[PERMISSIONS.ATTENDANCE.CREATE]}>
          <div className="flex w-full gap-2 sm:w-auto">
            <Button asChild variant="outline" className={ACTION}>
              <Link href={`/${locale}/attendance/take?scan=1`}><ScanLine aria-hidden="true" />{t("attendances.scan.open")}</Link>
            </Button>
            <Button asChild className={`${ACTION} font-semibold`}>
              <Link href={`/${locale}/attendance/take`}>{t("attendances.take.open")}</Link>
            </Button>
          </div>
        </PermissionGuard>
      </header>
      <Tabs value={filters.tab} onValueChange={(tab) => setFilter("tab", tab)} className="gap-5">
        <div className="border-b">
          <TabsList variant="line" className="h-11! gap-4 p-0">
            {TABS.map((tab) => (
              <TabsTrigger key={tab} value={tab} className="px-1 font-semibold after:bottom-0! after:bg-primary">
                {t(`attendances.tabs.${tab}`)}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        <TabsContent value="gatherings"><GatheringsTab /></TabsContent>
        <TabsContent value="people"><PeopleTab /></TabsContent>
      </Tabs>
    </div>
  );
}
