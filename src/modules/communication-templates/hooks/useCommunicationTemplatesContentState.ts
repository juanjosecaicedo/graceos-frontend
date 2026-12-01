"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { Filters, CommunicationTemplateResource } from "../types";
import {
  useCommunicationTemplates,
  useEntityTypes,
} from "../hooks/useCommunicationTemplatesQueries";
import { useCommunicationTemplatesMutations } from "../hooks/useCommunicationTemplatesMutations";
import { usePermissions } from "@/components/auth/permission-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { useTranslation } from "@/context/i18n-context";
import { useTableUrlState } from "@/hooks/use-table-url-state";

const TEMPLATES_TABLE_SCHEMA = {
  church_id: { type: "number" },
} as const;

export function useCommunicationTemplatesContentState() {
  const router = useRouter();
  const { t, locale } = useTranslation();

  const urlState = useTableUrlState({
    schema: TEMPLATES_TABLE_SCHEMA,
    defaultPage: 1,
    defaultPageSize: 10,
  });

  const filtersData: Filters = useMemo(
    () => ({
      search: urlState.search,
      church_id: urlState.filters.church_id,
      page: urlState.page,
      perPage: urlState.perPage,
    }),
    [urlState.search, urlState.filters.church_id, urlState.page, urlState.perPage],
  );

  const permissions = usePermissions();
  const canEdit = permissions.hasPermission(PERMISSIONS.COMMUNICATION_TEMPLATES.EDIT);
  const canDelete = permissions.hasPermission(PERMISSIONS.COMMUNICATION_TEMPLATES.DELETE);

  const { data: templateData, isLoading, refetch } = useCommunicationTemplates(filtersData);
  const templates = useMemo(() => templateData?.data ?? [], [templateData]);
  const pagination = useMemo(() => ({
    page: templateData?.meta.current_page ?? 1,
    pageSize: templateData?.meta.per_page ?? 10,
    total: templateData?.meta.total ?? 0,
  }), [templateData]);

  const { data: entityTypesData } = useEntityTypes();
  const entityTypes = useMemo(() => entityTypesData?.data ?? [], [entityTypesData]);

  const { destroy, isLoading: mutationLoading } = useCommunicationTemplatesMutations();

  const handleEdit = (item: CommunicationTemplateResource) => {
    router.push(`/${locale}/communication-templates/${item.id}/edit`);
  };

  const handleCreate = () => {
    router.push(`/${locale}/communication-templates/create`);
  };

  const handleDelete = async (id: string | number) => {
    try {
      await destroy.mutateAsync(id);
    } catch {
      // handled by mutation onError
    }
  };

  return {
    t,
    locale,
    urlState,
    canEdit,
    canDelete,
    templates,
    pagination,
    entityTypes,
    isLoading: isLoading || mutationLoading,
    refetch,
    handleEdit,
    handleCreate,
    handleDelete,
  };
}

