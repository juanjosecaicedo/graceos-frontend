"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { EventResource, EventFilters } from "@/modules/events/types";
import { useEvents, useEventsStatistics } from "@/modules/events/hooks/useEvents";
import Statistics from "@/modules/events/components/statistics";
import { DataTable } from "@/components/data-table";
import { useEventsMutations } from "@/modules/events/hooks/useEventsMutations";
import { getEventColumns } from "./event-columns";
import { useTableUrlState } from "@/hooks/use-table-url-state";
import { useTranslation } from "@/context/i18n-context";
import { EventsToolbar } from "./list/EventsToolbar";

const EVENTS_TABLE_SCHEMA = {
  church_id: { type: "number" },
} as const;

export default function EventsContent() {
  const router = useRouter();
  const { t } = useTranslation();

  const urlState = useTableUrlState({
    schema: EVENTS_TABLE_SCHEMA,
    defaultPage: 1,
    defaultPageSize: 10,
  });

  const filters: EventFilters = useMemo(
    () => ({
      search: urlState.search,
      church_id: urlState.filters.church_id,
      page: urlState.page,
      per_page: urlState.perPage,
    }),
    [urlState.search, urlState.filters.church_id, urlState.page, urlState.perPage],
  );

  const { data: eventsData, isLoading: eventsLoading } = useEvents(filters);
  const { data: evetStatisticsData, isLoading: statisticsLoading } =
    useEventsStatistics(filters.church_id);
  const { deleteEvent } = useEventsMutations();

  const events = useMemo(() => eventsData?.data || [], [eventsData]);
  const columns = useMemo(() => getEventColumns(t), [t]);

  return (
    <div className="flex flex-col gap-6">
      <Statistics statistics={evetStatisticsData?.data} isLoading={statisticsLoading} />

      <DataTable
        columns={columns}
        data={events}
        loading={eventsLoading || statisticsLoading}
        onEdit={(event: EventResource) => router.push(`/events/${event.id}/editar`)}
        onDelete={async (eventId) => {
          await deleteEvent.mutateAsync(eventId as string);
        }}
        onRowClick={(event: EventResource) => router.push(`/events/${event.id}`)}
        pagination={{
          page: urlState.page,
          pageSize: urlState.perPage,
          total: eventsData?.meta?.total || 0,
          onPageChange: urlState.setPage,
          onPageSizeChange: urlState.setPageSize,
        }}
        churchValue={urlState.filters.church_id ?? null}
        onChangeChurch={(value) => urlState.setFilter("church_id", value ?? undefined)}
        searchValue={urlState.search}
        onSearchChange={urlState.setSearch}
        onResetFilters={urlState.resetFilters}
        showConfirmOnDelete={true}
        deleteConfirmTitle={t("events.delete_dialog_title")}
        deleteConfirmDescription={t("events.delete_dialog_desc")}
        deleteConfirmButtonText={t("events.delete_dialog_confirm")}
        timestamps
        enableColumnOrdering
        storageKey="events-columns"
        enableColumnSizing
        toolbar={<EventsToolbar />}
      />
    </div>
  );
}
