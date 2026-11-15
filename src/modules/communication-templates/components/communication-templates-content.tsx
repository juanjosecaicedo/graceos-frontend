"use client";

import { DataTable } from "@/components/data-table";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { EyeIcon, Plus, RefreshCw } from "lucide-react";
import { TemplateStatsCards } from "./template-stats-cards";
import { getTemplateColumns } from "./template-columns";
import LoadDefaultTemplates from "./LoadDefaultTemplates";
import { PERMISSIONS } from "@/lib/permissions";
import { useCommunicationTemplatesContentState } from "../hooks/useCommunicationTemplatesContentState";

export function CommunicationTemplatesContent() {
  const state = useCommunicationTemplatesContentState();
  const { urlState } = state;

  return (
    <div className="flex flex-col gap-6">
      <TemplateStatsCards />
      <DataTable
        columns={getTemplateColumns(state.t, state.entityTypes)}
        data={state.templates}
        searchPlaceholder={state.t("communication_templates.form.search")}
        searchValue={urlState.search}
        onSearchChange={urlState.setSearch}
        filters={[]}
        onResetFilters={urlState.resetFilters}
        pagination={{
          page: urlState.page,
          pageSize: urlState.perPage,
          total: state.pagination.total,
          onPageChange: urlState.setPage,
          onPageSizeChange: urlState.setPageSize,
        }}
        loading={state.isLoading}
        onRefresh={state.refetch}
        actions={(item) => (
          <Tooltip>
            <TooltipTrigger asChild>
              <a
                href={`/api/communication-templates/${item.id}/preview`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button variant="ghost" size="sm" aria-label={state.t("communication_templates.actions.preview")}>
                  <EyeIcon className="size-4" />
                </Button>
              </a>
            </TooltipTrigger>
            <TooltipContent>{state.t("communication_templates.actions.preview")}</TooltipContent>
          </Tooltip>
        )}
        onEdit={state.canEdit ? state.handleEdit : undefined}
        onDelete={state.canDelete ? state.handleDelete : undefined}
        showConfirmOnDelete
        churchValue={urlState.filters.church_id ?? null}
        onChangeChurch={(value) => urlState.setFilter("church_id", value)}
        timestamps
        toolbar={
          <PermissionGuard permissions={[PERMISSIONS.COMMUNICATION_TEMPLATES.CREATE]}>
            <LoadDefaultTemplates />
            <Button
              variant="outline"
              size="sm"
              onClick={() => urlState.setFilter("church_id", undefined)}
            >
              <RefreshCw data-icon="inline-start" />
              <span>{state.t("communication_templates.actions.clear_filter")}</span>
            </Button>
            <Button size="sm" onClick={state.handleCreate}>
              <Plus data-icon="inline-start" />
              {state.t("communication_templates.actions.new_template")}
            </Button>
          </PermissionGuard>
        }
      />
    </div>
  );
}
