"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { DataTable, type DataTableFilter } from "@/components/data-table";
import type { SortDirection } from "@/components/data-table/types";
import { Plus } from "lucide-react";
import { usePermissions } from "@/components/auth/permission-guard";
import { useMembers } from "@/modules/members/hooks/useMembersQueries";
import { useMembersMutations } from "@/modules/members/hooks/useMembersMutations";
import { getColumns } from "./member-columns";
import { MemberStatsCards } from "./stats/member-stats-cards";
import { Filters, MemberResource } from "@/modules/members/types/members";
import { useTranslation } from "@/context/i18n-context";

export const MembersContent = () => {
  const router = useRouter();
  const { hasPermission } = usePermissions();
  const { t } = useTranslation();

  const [filters, setFilters] = useState<Filters>({
    status: "all",
    spiritual_level: "all",
    employee: "all",
    church_id: undefined,
    search: undefined,
    sortBy: undefined,
    sortOrder: undefined,
  });

  const { data, isLoading, refetch } = useMembers({
    ...filters,
    page: 1,
    perPage: 100,
    is_visitor: false,
  });

  const { destroy } = useMembersMutations();

  const canEdit = hasPermission("edit_members");
  const canDelete = hasPermission("delete_members");

  const handleEdit = (member: MemberResource) => {
    router.push(`/members/${member.id}/edit`);
  };

  const handleDelete = async (memberId: string | number) => {
    await destroy.mutateAsync(memberId);
  };

  const dataTableFilters: DataTableFilter[] = [
    {
      key: "status",
      label: t("members.filters.status"),
      value: filters.status || "all",
      onChange: (value) => setFilters((prev) => ({ ...prev, status: value })),
      options: [
        { label: t("members.filters.all_status"), value: "all" },
        { label: t("members.filters.active"), value: "active" },
        { label: t("members.filters.inactive"), value: "inactive" },
        { label: t("members.filters.transferred"), value: "transferred" },
      ],
    },
    {
      key: "spiritual_level",
      label: t("members.filters.spiritual_level"),
      value: filters.spiritual_level || "all",
      onChange: (value) =>
        setFilters((prev) => ({ ...prev, spiritual_level: value })),
      options: [
        { label: t("members.filters.all_levels"), value: "all" },
        { label: t("members.filters.new_believer"), value: "new_believer" },
        { label: t("members.filters.growing"), value: "growing" },
        { label: t("members.filters.mature"), value: "mature" },
        { label: t("members.filters.leader"), value: "leader" },
      ],
    },
    {
      key: "employee",
      label: t("members.filters.type"),
      value: filters.employee || "all",
      onChange: (value) => setFilters((prev) => ({ ...prev, employee: value })),
      options: [
        { label: t("members.filters.all_types"), value: "all" },
        { label: t("members.filters.employees"), value: "employee" },
        { label: t("members.filters.only_members"), value: "member" },
      ],
    },
  ];

  const filteredMembers = useMemo(() => {
    const members = data?.data || [];
    return members.filter((member: MemberResource) => {
      const attrs = member.attributes;
      const matchesStatus =
        filters.status === "all" || attrs.status === filters.status;
      const matchesLevel =
        filters.spiritual_level === "all" ||
        attrs.spiritual_level === filters.spiritual_level;
      const matchesEmployee =
        filters.employee === "all" ||
        (filters.employee === "employee" && attrs.is_employee) ||
        (filters.employee === "member" && !attrs.is_employee);
      return matchesStatus && matchesLevel && matchesEmployee;
    });
  }, [data, filters]);

  return (
    <div className="space-y-6 min-w-0">
      <MemberStatsCards churchId={filters.church_id} />

      <DataTable
        columns={getColumns(t)}
        data={filteredMembers}
        searchKey="id"
        searchPlaceholder={t("members.filters.search")}
        filters={dataTableFilters}
        loading={isLoading}
        onEdit={canEdit ? handleEdit : undefined}
        onDelete={canDelete ? handleDelete : undefined}
        onRowClick={(member: MemberResource) =>
          router.push(`/members/${member.id}`)
        }
        showConfirmOnDelete={true}
        enableColumnVisibility={true}
        enableColumnOrdering
        enableColumnSizing
        storageKey="members_column_order"
        onRefresh={refetch}
        onChangeChurch={(churchId) =>
          setFilters((prev) => ({
            ...prev,
            church_id: churchId ? Number(churchId) : undefined,
          }))
        }
        onSearchChange={(search) => setFilters((prev) => ({ ...prev, search }))}
        sortOptions={[
          { value: "first_name", label: "Nombre" },
          { value: "last_name", label: "Apellido" },
          { value: "created_at", label: "Fecha de creación" },
          { value: "updated_at", label: "Última actualización" },
        ]}
        sortKey={filters.sortBy}
        sortDirection={filters.sortOrder as SortDirection | undefined}
        onSortChange={(key, direction) =>
          setFilters((prev) => ({
            ...prev,
            sortBy: key || undefined,
            sortOrder: key ? direction : undefined,
          }))
        }
        toolbar={
          <div className="flex gap-2">
            <Button onClick={() => router.push("/members/visitors")}>
              {t("members.actions.visitors")}
            </Button>
            <Button onClick={() => router.push("/members/create")}>
              <Plus className="mr-2 h-4 w-4" />
              {t("members.actions.new_member")}
            </Button>
          </div>
        }
        enableSelection={false}
        enableSorting={true}
        emptyMessage={t("members.messages.empty_message")}
        timestamps={true}
      />
    </div>
  );
};
