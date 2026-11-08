"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Plus, QrCode, Users } from "lucide-react";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { EventResource, EventFilters } from "@/modules/events/types";
import {
  useEvents,
  useEventsStatistics,
} from "@/modules/events/hooks/useEvents";
import Statistics from "@/modules/events/components/statistics";
import { DataTable } from "@/components/data-table";
import { useEventsMutations } from "@/modules/events/hooks/useEventsMutations";
import { getEventColumns } from "./event-columns";
import { handleGenericFilterChange } from "@/lib/utils";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";

export default function EventsContent() {
  const router = useRouter();
  const { t } = useTranslation();

  const [filters, setFilters] = useState<EventFilters>({
    search: "",
    page: 1,
    per_page: 10,
  });
  const { data: eventsData, isLoading: eventsLoading } = useEvents(filters);
  const { data: evetStatisticsData, isLoading: statisticsLoading } =
    useEventsStatistics(filters.church_id);

  const { deleteEvent } = useEventsMutations();

  const handleEdit = (event: EventResource) => {
    router.push(`/events/${event.id}/editar`);
  };

  const handleDelete = async (eventId: number | string) => {
    await deleteEvent.mutateAsync(eventId as string);
  };

  const events = useMemo(() => eventsData?.data || [], [eventsData]);
  const pagination = useMemo(
    () => ({
      page: eventsData?.meta?.current_page || 1,
      pageSize: eventsData?.meta?.per_page || 10,
      total: eventsData?.meta?.total || 0,
    }),
    [eventsData],
  );

  const isLoading = eventsLoading || statisticsLoading;

  const columns = useMemo(() => getEventColumns(t), [t]);

  return (
    <div className="flex flex-col gap-6">
      <Statistics
        statistics={evetStatisticsData?.data}
        isLoading={statisticsLoading}
      />

      <DataTable
        columns={columns}
        data={events}
        loading={isLoading}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onRowClick={(event: EventResource) =>
          router.push(`/events/${event.id}`)
        }
        pagination={{
          page: pagination.page,
          pageSize: pagination.pageSize,
          total: pagination.total,
          onPageChange: (page) =>
            handleGenericFilterChange("page", page, setFilters),
          onPageSizeChange: (pageSize) =>
            handleGenericFilterChange("per_page", pageSize, setFilters),
        }}
        onChangeChurch={(value) =>
          handleGenericFilterChange("church_id", value, setFilters)
        }
        onSearchChange={(value) =>
          handleGenericFilterChange("search", value, setFilters)
        }
        showConfirmOnDelete={true}
        deleteConfirmTitle={t("events.delete_dialog_title")}
        deleteConfirmDescription={t("events.delete_dialog_desc")}
        deleteConfirmButtonText={t("events.delete_dialog_confirm")}
        timestamps
        enableColumnOrdering
        storageKey="events-columns"
        enableColumnSizing
        toolbar={
          <div className="flex items-center gap-2">
            <PermissionGuard permissions={[PERMISSIONS.EVENT_REGISTRATIONS.CHECKIN]}>
              <Button asChild variant="outline" size="sm">
                <Link href="/events/check-in">
                  <QrCode data-icon="inline-start" />
                  <span>{t("events.actions.qr_scanner")}</span>
                </Link>
              </Button>
            </PermissionGuard>
            <PermissionGuard permissions={[PERMISSIONS.EVENT_REGISTRATIONS.VIEW]}>
              <Button asChild variant="outline" size="sm">
                <Link href="/events/registrations">
                  <Users data-icon="inline-start" />
                  <span>{t("events.actions.registrations")}</span>
                </Link>
              </Button>
            </PermissionGuard>
            <PermissionGuard permissions={[PERMISSIONS.EVENTS.CREATE]}>
              <Button asChild size="sm">
                <Link href="/events/crear">
                  <Plus data-icon="inline-start" />
                  {t("events.form.btn_new")}
                </Link>
              </Button>
            </PermissionGuard>
          </div>
        }
      />
    </div>
  );
}
