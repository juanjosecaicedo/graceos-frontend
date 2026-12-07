"use client";

import { useMemo, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { ChurchIcon, Search } from "lucide-react";
import ChruchComboboxField from "@/components/church-field";
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { PERMISSIONS } from "@/lib/permissions";
import { NewBelieverDialog } from "@/modules/members/components/new-believer-dialog";
import { useSpiritualTracking } from "@/modules/spiritual-tracking/hooks/useSpiritualTrackingQueries";
import { SpiritualStatsCards } from "@/modules/spiritual-tracking/components/spiritual-stats-cards";
import { SpiritualFiltersLegend } from "@/modules/spiritual-tracking/components/spiritual-filters-legend";
import { SpiritualMemberCard } from "@/modules/spiritual-tracking/components/spiritual-member-card";
import { SpiritualLoadingSkeleton } from "@/modules/spiritual-tracking/components/spiritual-loading-skeleton";
import { useTranslation } from "@/context/i18n-context";

export default function SpiritualTrackingPage() {
  const { t } = useTranslation();
  const [church_id, setChurchId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const { data, isLoading, isFetching } = useSpiritualTracking(
    { church_id: church_id ?? undefined, perPage: 100 },
    { enabled: !!church_id },
  );

  const members = useMemo(() => data?.data ?? [], [data]);
  const summary = data?.meta?.summary;

  const filtered = useMemo(() => {
    return [...members]
      .filter((m) => {
        const matchesSearch = m.attributes.full_name.toLowerCase().includes(search.toLowerCase());
        const matchesStatus = statusFilter === "all" || m.attributes.status === statusFilter;
        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => b.attributes.spiritual_score - a.attributes.spiritual_score);
  }, [members, search, statusFilter]);

  const stats = useMemo(() => {
    const total = summary?.total_members ?? members.length;
    const active = summary?.active_members ?? members.filter((m) => m.attributes.status === "active").length;
    const baptized = summary?.baptized_members ?? members.filter((m) => m.attributes.baptized).length;
    const avgScore = members.length > 0 ? members.reduce((acc, m) => acc + m.attributes.spiritual_score, 0) / members.length : 0;
    const activePct = total > 0 ? Math.round((active / total) * 100) : 0;
    const baptizedPct = total > 0 ? Math.round((baptized / total) * 100) : 0;
    return { total, baptized, active, avgScore, activePct, baptizedPct };
  }, [members, summary]);

  return (
    <LayoutPage
      breadcrumbs={[{ label: t("spiritual_tracking_page.title") }]}
      permission_view={PERMISSIONS.SPIRITUAL_TRACKING.VIEW}
      title={t("spiritual_tracking_page.title")}
      description={t("spiritual_tracking_page.description")}
    >
      <div className="flex flex-col gap-6">
        <Card className="border border-border/80 shadow-2xs">
          <CardContent className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 flex-1">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground shrink-0">
                <ChurchIcon className="size-4 text-primary" /><span>{t("spiritual_tracking_page.select_church_label")}</span>
              </div>
              <ChruchComboboxField type="openField" placeholder={t("spiritual_tracking_page.select_church_placeholder")} emptyMessage={t("spiritual_tracking_page.no_churches_available")} asFilter value={church_id} onChange={(val) => setChurchId(val ?? null)} className="w-full sm:w-72" />
              {church_id && <span className="text-xs text-muted-foreground font-medium">{isFetching ? t("spiritual_tracking_page.updating") : `${stats.total} ${stats.total !== 1 ? t("spiritual_tracking_page.member_plural") : t("spiritual_tracking_page.member_single")}`}</span>}
            </div>
            <NewBelieverDialog key={church_id ?? "none"} defaultChurchId={church_id ?? undefined} />
          </CardContent>
        </Card>
        {!church_id ? (
          <Empty className="py-16"><EmptyHeader><EmptyMedia variant="icon"><ChurchIcon className="size-6 text-muted-foreground" /></EmptyMedia><EmptyTitle>{t("spiritual_tracking_page.empty_church_title")}</EmptyTitle><EmptyDescription>{t("spiritual_tracking_page.empty_church_description")}</EmptyDescription></EmptyHeader></Empty>
        ) : (
          <>
            <SpiritualStatsCards stats={stats} isLoading={isLoading} />
            <SpiritualFiltersLegend search={search} onSearchChange={setSearch} statusFilter={statusFilter} onStatusChange={setStatusFilter} />
            {isLoading ? <SpiritualLoadingSkeleton /> : filtered.length === 0 ? (
              <Empty className="py-12"><EmptyHeader><EmptyMedia variant="icon"><Search className="size-6 text-muted-foreground" /></EmptyMedia><EmptyTitle>{t("spiritual_tracking_page.empty_results_title")}</EmptyTitle><EmptyDescription>{t("spiritual_tracking_page.empty_results_description")}</EmptyDescription></EmptyHeader></Empty>
            ) : (
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between text-xs text-muted-foreground px-1">
                  <span>{t("spiritual_tracking_page.list.showing").replace("{filtered}", String(filtered.length)).replace("{total}", String(members.length))}</span>
                  <span>{t("spiritual_tracking_page.list.sorted_by")}</span>
                </div>
                <div className="flex flex-col gap-2.5">{filtered.map((member, index) => <SpiritualMemberCard key={member.id} member={member} rank={index + 1} />)}</div>
              </div>
            )}
          </>
        )}
      </div>
    </LayoutPage>
  );
}
