"use client";

import { DataTable } from "@/components/data-table";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { EyeIcon, Plus, RefreshCw } from "lucide-react";
import { TemplateStatsCards } from "./template-stats-cards";
import { getTemplateColumns } from "./template-columns";
import LoadDefaultTemplates from "./LoadDefaultTemplates";
import { handleGenericFilterChange } from "@/lib/utils";
import { PERMISSIONS } from "@/lib/permissions";
import { useCommunicationTemplatesContentState } from "../hooks/useCommunicationTemplatesContentState";

export function CommunicationTemplatesContent() {
  const state = useCommunicationTemplatesContentState();

  return (
    <div className="flex flex-col gap-6">
      <TemplateStatsCards />
      <DataTable
        columns={getTemplateColumns(state.t, state.entityTypes)}
        data={state.templates}
        searchPlaceholder={state.t("communication_templates.form.search")}
        onSearchChange={(value) =>
          state.setFiltersData((prev) => ({ ...prev, search: value, page: 1 }))
        }
        filters={[]}
        pagination={{
          page: state.pagination.page,
          pageSize: state.pagination.pageSize,
          total: state.pagination.total,
          onPageChange: (p) => handleGenericFilterChange("page", p, state.setFiltersData),
          onPageSizeChange: (ps) => handleGenericFilterChange("perPage", ps, state.setFiltersData),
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
        onChangeChurch={(value) => handleGenericFilterChange("church_id", value, state.setFiltersData)}
        timestamps
        toolbar={
          <PermissionGuard permissions={[PERMISSIONS.COMMUNICATION_TEMPLATES.CREATE]}>
            <LoadDefaultTemplates />
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleGenericFilterChange("church_id", undefined, state.setFiltersData)}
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
