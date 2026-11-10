"use client";

import { useMemo } from "react";
import { useTranslation } from "@/context/i18n-context";
import { usePermissions } from "@/components/auth/permission-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { DataTable } from "@/components/data-table";
import { EventRegistration } from "@/modules/events/types";
import { getEventRegistrationsColumns } from "@/modules/events/components/event-registrations-columns";
import { RegistrationPaymentModal } from "@/modules/events/components/registration-payment-modal";
import { useEventRegistrationsState } from "./registrations/useEventRegistrationsState";
import { useRegistrationTableFilters } from "./registrations/useRegistrationTableFilters";
import { EventRegistrationsCounters } from "./registrations/EventRegistrationsCounters";
import { RegistrationRowActions } from "./registrations/RegistrationRowActions";
import { RegistrationsToolbar } from "./registrations/RegistrationsToolbar";

interface EventRegistrationsContentProps {
  eventId?: string;
}

export function EventRegistrationsContent({ eventId }: EventRegistrationsContentProps) {
  const { t } = useTranslation();
  const { hasPermission } = usePermissions();
  const canDelete = hasPermission(PERMISSIONS.EVENT_REGISTRATIONS.DELETE);
  const state = useEventRegistrationsState(eventId);
  const tableFilters = useRegistrationTableFilters(eventId, state.eventsList, state.filters, state.setFilters, t);
  const columns = useMemo(() => getEventRegistrationsColumns(t), [t]);

  return (
    <div className="space-y-6">
      <EventRegistrationsCounters counters={state.counters} t={t} />
      <DataTable
        columns={columns}
        data={state.registrationsList}
        loading={state.isLoading}
        enableSearch
        onSearchChange={(val) => state.setFilters((prev) => ({ ...prev, search: val, page: 1 }))}
        searchPlaceholder={t("events.registrations.search_placeholder")}
        filters={tableFilters}
        onRefresh={state.refetch}
        onDelete={canDelete ? async (id) => { await state.handleDeleteRegistration(id); } : undefined}
        showConfirmOnDelete={true}
        deleteConfirmTitle={t("events.registrations.cancel_dialog_title")}
        deleteConfirmDescription={t("events.registrations.cancel_dialog_desc")}
        deleteConfirmButtonText={t("events.registrations.cancel_dialog_confirm")}
        actions={(reg: EventRegistration) => (
          <RegistrationRowActions
            reg={reg}
            onCheckIn={state.handleCheckIn}
            onOpenPaymentModal={state.handleOpenPaymentModal}
            t={t}
          />
        )}
        toolbar={
          <RegistrationsToolbar
            eventId={eventId}
            isExporting={state.isExporting}
            onExport={state.handleExport}
            t={t}
          />
        }
        pagination={{
          page: state.response?.meta?.current_page || 1,
          pageSize: state.response?.meta?.per_page || 15,
          total: state.response?.meta?.total || state.registrationsList.length,
          onPageChange: (page: number) => state.setFilters((prev) => ({ ...prev, page })),
          onPageSizeChange: (pageSize: number) =>
            state.setFilters((prev) => ({ ...prev, per_page: pageSize, page: 1 })),
        }}
      />
      <RegistrationPaymentModal
        registration={state.selectedRegistration}
        open={state.paymentModalOpen}
        onOpenChange={state.setPaymentModalOpen}
      />
    </div>
  );
}
