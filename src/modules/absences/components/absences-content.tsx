"use client";

import { useState, useMemo } from "react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Palmtree, Stethoscope, Clock } from "lucide-react";
import { useAbsences, useAbsenceStatistics } from "../hooks/useAbsencesQueries";
import { useAbsencesMutations } from "../hooks/useAbsencesMutations";
import { AbsenceStatsCards } from "./absence-stats-cards";
import { getAbsenceColumns } from "./absence-columns";
import { ApproveRejectDialog } from "./approve-reject-dialog";
import { DataTable, type DataTableFilter } from "@/components/data-table";
import {
  AbsenceResource,
  AbsenceCategory,
  AbsenceStatus,
  AbsenceFilters,
} from "../types";
import { useTranslation } from "@/context/i18n-context";

export function AbsencesContent() {
  const { t } = useTranslation();

  // Tabs state: "all" | "vacation" | "illness" | "other"
  const [activeTab, setActiveTab] = useState<string>("all");

  // Filters
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [beneficiaryTypeFilter, setBeneficiaryTypeFilter] =
    useState<string>("all");
  const [page, setPage] = useState(1);
  const perPage = 15;

  // Approve / Reject modal state
  const [actionItem, setActionItem] = useState<AbsenceResource | null>(null);
  const [dialogMode, setDialogMode] = useState<"approve" | "reject" | null>(
    null,
  );

  // Queries
  const { data: stats, isLoading: statsLoading } = useAbsenceStatistics();

  const queryFilters: AbsenceFilters = {
    category: activeTab !== "all" ? (activeTab as AbsenceCategory) : undefined,
    status:
      statusFilter !== "all" ? (statusFilter as AbsenceStatus) : undefined,
    absentable_type:
      beneficiaryTypeFilter !== "all" ? beneficiaryTypeFilter : undefined,
    page,
    per_page: perPage,
  };

  const { data, isLoading, refetch } = useAbsences(queryFilters);
  const {
    approve,
    reject,
    destroy,
    isLoading: isMutationLoading,
  } = useAbsencesMutations();

  const absences = data?.data ?? [];

  const handleApprove = async (id: string | number) => {
    await approve.mutateAsync(id);
    refetch();
  };

  const handleReject = async (id: string | number, reason: string) => {
    await reject.mutateAsync({ id, data: { rejection_reason: reason } });
    refetch();
  };

  const handleDelete = (item: AbsenceResource) => {
    if (confirm(t("absences.messages.confirm_delete"))) {
      destroy.mutate(item.id, {
        onSuccess: () => refetch(),
      });
    }
  };

  const columns = useMemo(
    () =>
      getAbsenceColumns({
        t,
        onApprove: (item) => {
          setActionItem(item);
          setDialogMode("approve");
        },
        onReject: (item) => {
          setActionItem(item);
          setDialogMode("reject");
        },
        onDelete: handleDelete,
      }),
    [t],
  );

  const dataTableFilters: DataTableFilter[] = [
    {
      key: "status",
      label: t("absences.columns.status"),
      value: statusFilter,
      onChange: (value) => {
        setStatusFilter(value);
        setPage(1);
      },
      options: [
        { label: t("common.all"), value: "all" },
        { label: t("absences.statuses.requested"), value: "requested" },
        { label: t("absences.statuses.approved"), value: "approved" },
        { label: t("absences.statuses.rejected"), value: "rejected" },
        { label: t("absences.statuses.cancelled"), value: "cancelled" },
      ],
    },
    {
      key: "beneficiary_type",
      label: t("absences.beneficiary_type"),
      value: beneficiaryTypeFilter,
      onChange: (value) => {
        setBeneficiaryTypeFilter(value);
        setPage(1);
      },
      options: [
        { label: t("common.all"), value: "all" },
        { label: t("absences.employees"), value: "employee" },
        { label: t("absences.pastors"), value: "pastor" },
      ],
    },
  ];

  return (
    <div className="flex flex-col gap-6 pb-12">
      {/* Stats Cards */}
      <AbsenceStatsCards stats={stats} isLoading={statsLoading} />

      {/* Submodule Tabs: Todas, Vacaciones, Enfermedad, Otros */}
      <div className="space-y-4">
        <Tabs
          value={activeTab}
          onValueChange={(val) => {
            setActiveTab(val);
            setPage(1);
          }}
          className="w-full"
        >
          <TabsList className="bg-muted/40 p-1 border border-border/80 h-10">
            <TabsTrigger value="all" className="text-xs px-3 font-medium">
              {t("absences.tabs.all")}
            </TabsTrigger>
            <TabsTrigger
              value="vacation"
              className="text-xs px-3 font-medium gap-1.5"
            >
              <Palmtree className="size-3.5 text-amber-500" />
              {t("absences.tabs.vacations")}
            </TabsTrigger>
            <TabsTrigger
              value="illness"
              className="text-xs px-3 font-medium gap-1.5"
            >
              <Stethoscope className="size-3.5 text-rose-500" />
              {t("absences.tabs.illness")}
            </TabsTrigger>
            <TabsTrigger
              value="other"
              className="text-xs px-3 font-medium gap-1.5"
            >
              <Clock className="size-3.5 text-blue-500" />
              {t("absences.tabs.other")}
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Data Table */}
        <DataTable
          columns={columns}
          data={absences}
          filters={dataTableFilters}
          loading={isLoading}
        />
      </div>

      {/* Approve / Reject Dialog */}
      <ApproveRejectDialog
        absence={actionItem}
        mode={dialogMode}
        isOpen={!!dialogMode}
        onClose={() => {
          setDialogMode(null);
          setActionItem(null);
        }}
        onApprove={handleApprove}
        onReject={handleReject}
        isLoading={isMutationLoading}
      />
    </div>
  );
}
