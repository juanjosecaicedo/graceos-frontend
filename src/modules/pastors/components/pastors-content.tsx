"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { DataTable, type DataTableFilter } from "@/components/data-table";
import { Plus } from "lucide-react";
import { usePastors } from "@/modules/pastors/hooks/usePastorsQueries";
import { usePastorsMutations } from "@/modules/pastors/hooks/usePastorsMutations";
import { getPastorColumns } from "./pastor-columns";
import { PastorStatsCards } from "./stats/pastor-stats-cards";
import { PastorFilters, PastorResource } from "@/modules/pastors/types";
import { useTranslation } from "@/context/i18n-context";
import { PermissionGuard } from "@/components/auth/permission-guard";

export function PastorsContent() {
  const router = useRouter();
  const { t } = useTranslation();

  const [filters, setFilters] = useState<PastorFilters>({
    status: undefined,
    pastoral_role: undefined,
    search: undefined,
  });

  const [page, setPage] = useState(1);
  const perPage = 15;

  const { data, isLoading, refetch } = usePastors({
    ...filters,
    page,
    perPage,
  });
  const { destroy } = usePastorsMutations();

  const pastors = data?.data ?? [];
  const meta = data?.meta;

  const dataTableFilters: DataTableFilter[] = [
    {
      key: "status",
      label: t("pastors.filters.status"),
      value: filters.status ?? "all",
      onChange: (value) =>
        setFilters((prev) => ({
          ...prev,
          status: value === "all" ? undefined : value,
        })),
      options: [
        { label: t("pastors.filters.all_status"), value: "all" },
        { label: t("pastors.filters.active"), value: "active" },
        { label: t("pastors.filters.inactive"), value: "inactive" },
        { label: t("pastors.filters.retired"), value: "retired" },
        { label: t("pastors.filters.suspended"), value: "suspended" },
        { label: t("pastors.filters.on_leave"), value: "on_leave" },
      ],
    },
    {
      key: "pastoral_role",
      label: t("pastors.filters.role"),
      value: filters.pastoral_role ?? "all",
      onChange: (value) =>
        setFilters((prev) => ({
          ...prev,
          pastoral_role: value === "all" ? undefined : value,
        })),
      options: [
        { label: t("pastors.filters.all_roles"), value: "all" },
        { label: "Pastor Principal", value: "senior_pastor" },
        { label: "Pastor Asociado", value: "associate_pastor" },
        { label: "Pastor Auxiliar", value: "assistant_pastor" },
        { label: "Pastor de Jóvenes", value: "youth_pastor" },
        { label: "Pastor de Alabanza", value: "worship_pastor" },
        { label: "Pastor de Niños", value: "children_pastor" },
        { label: "Pastor Ejecutivo", value: "executive_pastor" },
        { label: "Pastor de Misiones", value: "missions_pastor" },
      ],
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <PastorStatsCards />

      <DataTable
        columns={getPastorColumns(t)}
        data={pastors}
        searchKey="id"
        searchPlaceholder={t("pastors.filters.search")}
        filters={dataTableFilters}
        loading={isLoading}
        onEdit={(pastor: PastorResource) =>
          router.push(`/pastors/${pastor.id}/edit`)
        }
        onDelete={async (id: string) => {
          await destroy.mutateAsync(id);
        }}
        showConfirmOnDelete
        enableColumnVisibility
        onRefresh={refetch}
        onSearchChange={(search) =>
          setFilters((prev) => ({ ...prev, search: search || undefined }))
        }
        onChangeChurch={(churchId) =>
          setFilters((prev) => ({ ...prev, church_id: churchId }))
        }
        onRowClick={(pastor: PastorResource) =>
          router.push(`/pastors/${pastor.id}`)
        }
        pagination={
          meta
            ? {
                page,
                pageSize: perPage,
                total: meta.total,
                onPageChange: setPage,
                onPageSizeChange: () => {},
              }
            : undefined
        }
        toolbar={
          <PermissionGuard permissions={["create_pastors"]}>
            <Button size="sm" onClick={() => router.push("/pastors/create")}>
              <Plus data-icon="inline-start" />
              {t("pastors.actions.new_pastor")}
            </Button>
          </PermissionGuard>
        }
        enableSorting
        emptyMessage={t("pastors.messages.empty")}
      />
    </div>
  );
}
