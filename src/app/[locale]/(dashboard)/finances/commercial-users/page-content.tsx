"use client";

import { useMemo, useState } from "react";
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { DataTable } from "@/components/data-table";
import { useTableUrlState } from "@/hooks/use-table-url-state";
import { CommercialUserFormData, commercialUserSchema } from "@/modules/commercial-users/validations/commercial-users";
import { CommercialUserResource, Filters } from "@/modules/commercial-users/types/commercial-users";
import { useCommercialUsersQuery } from "@/modules/commercial-users/hooks/useCommercialUsersQueries";
import { useCommercialUsersMutations } from "@/modules/commercial-users/hooks/useCommercialUsersMutations";
import { CommercialUserDialog } from "@/modules/commercial-users/components/commercial-user-dialog";
import { getCommercialUsersColumns } from "@/modules/commercial-users/components/commercial-users-columns";
import { CommercialUsersToolbar } from "@/modules/commercial-users/components/commercial-users-toolbar";
import { getCommercialUserFormValues } from "@/modules/commercial-users/components/commercial-users-form-helpers";
import { useTranslation } from "@/context/i18n-context";

const SCHEMA = {} as const;

export default function CommercialUsers() {
  const { t } = useTranslation();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [selected, setSelected] = useState<CommercialUserResource | null>(null);

  const form = useForm<CommercialUserFormData>({ resolver: zodResolver(commercialUserSchema), defaultValues: {} });
  const urlState = useTableUrlState({ schema: SCHEMA, defaultPage: 1, defaultPageSize: 10 });
  const filtersData: Filters = useMemo(
    () => ({ search: urlState.search, page: urlState.page, perPage: urlState.perPage }),
    [urlState.search, urlState.page, urlState.perPage]
  );
  const { data, isLoading } = useCommercialUsersQuery(filtersData);
  const { create, update, destroy, isLoading: isMutating } = useCommercialUsersMutations();

  const rows = useMemo(() => data?.data || [], [data]);
  const columns = useMemo(() => getCommercialUsersColumns(t), [t]);

  const onSubmit = (values: CommercialUserFormData) => {
    if (selected) update.mutate({ id: selected.id, ...values });
    else create.mutate(values);
    setIsDialogOpen(false);
    setSelected(null);
    setCurrentStep(1);
    form.reset({});
  };

  const handleEdit = (item: CommercialUserResource) => {
    setSelected(item);
    form.reset(getCommercialUserFormValues(item));
    setCurrentStep(1);
    setIsDialogOpen(true);
  };

  const handleNew = () => {
    setSelected(null);
    form.reset({});
    setCurrentStep(1);
    setIsDialogOpen(true);
  };

  return (
    <LayoutPage
      permission_view="view_commercial_users"
      breadcrumbs={[{ label: t("commercial_users.title") }]}
      title={t("commercial_users.title")}
      description={t("commercial_users.description")}
    >
      <DataTable
        columns={columns}
        data={rows}
        loading={isLoading}
        toolbar={<CommercialUsersToolbar onNew={handleNew} t={t} />}
        pagination={{
          page: urlState.page, pageSize: urlState.perPage, total: data?.meta.total || 0,
          onPageChange: urlState.setPage, onPageSizeChange: urlState.setPageSize,
        }}
        searchValue={urlState.search}
        onSearchChange={urlState.setSearch}
        onResetFilters={urlState.resetFilters}
        onEdit={handleEdit}
        onDelete={(id) => destroy.mutate(id)}
      />

      <CommercialUserDialog
        open={isDialogOpen}
        onOpenChange={(v) => { setIsDialogOpen(v); if (!v) { setSelected(null); setCurrentStep(1); form.reset({}); } }}
        selected={selected} form={form} currentStep={currentStep} setCurrentStep={setCurrentStep}
        onSubmit={onSubmit} isMutating={isMutating} t={t}
      />
    </LayoutPage>
  );
}
