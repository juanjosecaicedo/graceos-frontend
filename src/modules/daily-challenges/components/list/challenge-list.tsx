"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { usePermissions } from "@/components/auth/permission-guard";
import { DataTable, type DataTableFilter } from "@/components/data-table";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { useDailyChallengesTableState } from "../../hooks/useDailyChallengesTableState";
import { getChallengeColumns } from "./challenge-columns";

/** Every question in a searchable table, as an alternative to the calendar. */
export function ChallengeList() {
  const { t, locale } = useTranslation();
  const router = useRouter();
  const permissions = usePermissions();
  const state = useDailyChallengesTableState();
  const { urlState } = state;
  const columns = useMemo(() => getChallengeColumns({ t, locale }), [t, locale]);

  const selectFilter = (key: "status" | "difficulty" | "scope", values: string[], labelPrefix: string): DataTableFilter => ({
    key,
    label: t(`daily_challenges.filters.${key}`),
    value: urlState.filters[key],
    onChange: (v: string) => urlState.setFilter(key, v),
    options: [
      { label: t("daily_challenges.filters.all"), value: "all" },
      ...values.map((v) => ({ label: t(`${labelPrefix}.${v}`), value: v })),
    ],
  });

  const filters = [
    selectFilter("status", ["draft", "published"], "daily_challenges.status"),
    selectFilter("difficulty", ["easy", "medium", "hard"], "daily_challenges.difficulty"),
    selectFilter("scope", ["global", "church"], "daily_challenges.scope"),
  ];

  return (
    <DataTable
      columns={columns}
      data={state.challenges}
      searchKey="question"
      searchPlaceholder={t("daily_challenges.filters.search")}
      searchValue={urlState.search}
      onSearchChange={urlState.setSearch}
      filters={filters}
      onResetFilters={urlState.resetFilters}
      loading={state.loading}
      onEdit={permissions.hasPermission(PERMISSIONS.DAILY_CHALLENGES.EDIT)
        ? (row) => router.push(`/${locale}/daily-challenges/${row.id}/edit`)
        : undefined}
      onDelete={permissions.hasPermission(PERMISSIONS.DAILY_CHALLENGES.DELETE)
        ? (id) => state.handleDelete(id)
        : undefined}
      onRefresh={state.handleRefresh}
      pagination={{
        page: urlState.page,
        pageSize: urlState.perPage,
        total: state.meta?.total ?? 0,
        onPageChange: urlState.setPage,
        onPageSizeChange: urlState.setPageSize,
      }}
      storageKey="daily_challenges_table"
      enableSelection={false}
      showConfirmOnDelete
      emptyMessage={t("daily_challenges.list.empty")}
    />
  );
}
