"use client";

import { useMemo, useState } from "react";
import {
  PermissionGuard,
  usePermissions,
} from "@/components/auth/permission-guard";
import { clearPrice, handleGenericFilterChange } from "@/lib/utils";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  IncomeFormData,
  getIncomeSchema,
} from "@/modules/incomes/validations";
import { DataTable } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Filters, IncomeResource } from "@/modules/incomes/types/incomes";
import { IncomesApi } from "@/modules/incomes/api-client/incomes";
import { useIncomes } from "@/modules/incomes/hooks/useIncomeQueries";
import { useIncomesMutations } from "@/modules/incomes/hooks/useIncomesMutations";
import { SiigoIdentificationDialog } from "@/components/finances/siigo-identification-dialog";
import FormMultiple from "./form-multiple";
import { IncomeStatsCards } from "./stats/income-stats-cards";
import { getIncomeColumns } from "./income-columns";
import { IncomeFormDialog } from "./income-form-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Send, MoreHorizontal } from "lucide-react";
import { useSettings } from "@/context/settings-context";
import { useIncomeCategories } from "@/modules/income-categories/hooks/useIncomeCategoriesQueries";
import { toast } from "sonner";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";

export default function IncomesContent() {
  const { t, locale } = useTranslation();
  const { get } = useSettings();
  const billingSoftware = get<string>("finance_billing_software");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedIncome, setSelectedIncome] = useState<IncomeResource | null>(
    null,
  );
  const [siigoTargetIncome, setSiigoTargetIncome] =
    useState<IncomeResource | null>(null);
  const [sendingSiigo, setSendingSiigo] = useState(false);
  const permissions = usePermissions();
  const canEdit = permissions.hasPermission(PERMISSIONS.INCOMES.EDIT);
  const canDelete = permissions.hasPermission(PERMISSIONS.INCOMES.DELETE);

  const [filtersData, setFiltersData] = useState<Filters>({
    search: "",
    page: 1,
    perPage: 10,
  });

  const { data, isLoading: incomesLoading, refetch } = useIncomes(filtersData);
  const incomes = useMemo(() => data?.data ?? [], [data]);
  const meta = data?.meta;

  const { data: categoriesData } = useIncomeCategories({ perPage: 100 });
  const incomeCategories = useMemo(
    () =>
      (categoriesData?.data ?? []).map((c) => ({
        id: Number(c.id),
        name: c.attributes.name,
      })),
    [categoriesData],
  );

  const { create, update, destroy, isLoading } = useIncomesMutations();

  const schema = useMemo(() => getIncomeSchema(t), [t]);
  const columns = useMemo(() => getIncomeColumns(t, locale), [t, locale]);

  const form = useForm<IncomeFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      amount: 0,
      donor: "",
      date: new Date(),
    },
  });

  const onSubmit = async (formData: IncomeFormData) => {
    if (!selectedIncome) {
      create.mutate(formData, {
        onSuccess: () => {
          form.reset();
          setIsDialogOpen(false);
          setSelectedIncome(null);
        },
      });
    } else {
      update.mutate(
        { id: selectedIncome.id, ...formData },
        {
          onSuccess: () => {
            form.reset();
            setIsDialogOpen(false);
            setSelectedIncome(null);
          },
        },
      );
    }
  };

  const handleEdit = (income: IncomeResource) => {
    setSelectedIncome(income);
    form.reset({
      name: income.attributes.name,
      amount: clearPrice(income.attributes.amount),
      donor: income.attributes.donor ?? "",
      date: new Date(income.attributes.date),
      categoryId: income.attributes.category_id,
      memberId: income.attributes.member_id ?? undefined,
      churchId: income.attributes.church_id,
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string | number) => {
    destroy.mutate(id);
    setSelectedIncome(null);
  };

  const handleSendToSiigo = async (identification: string) => {
    if (!siigoTargetIncome) return;
    setSendingSiigo(true);
    try {
      await IncomesApi.sendToSiigo(siigoTargetIncome.id, {
        customer_identification: identification,
      });
      toast.success(t("incomes.messages.siigo_send_success"));
      refetch();
    } catch (e) {
      toast.error(
        e instanceof Error ? e.message : t("incomes.messages.siigo_send_error"),
      );
      throw e;
    } finally {
      setSendingSiigo(false);
    }
  };

  const handleReset = () => {
    setSelectedIncome(null);
    form.reset();
  };

  const isLoadingData = incomesLoading || isLoading;

  const customActions = (income: IncomeResource) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          aria-label={t("incomes.table.open_actions", {
            name: income.attributes.name,
          })}
        >
          <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>{t("incomes.table.actions")}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {income.attributes.status !== "sent" && (
          <DropdownMenuItem onClick={() => setSiigoTargetIncome(income)}>
            <Send className="mr-2 h-4 w-4" aria-hidden="true" />
            {t("incomes.table.send_to_siigo")}
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );

  return (
    <div>
      <IncomeStatsCards churchId={filtersData.church_id} />
      <DataTable
        columns={columns}
        data={incomes}
        searchKey="attributes.name"
        searchPlaceholder={t("incomes.table.search_placeholder")}
        filters={[]}
        loading={isLoadingData}
        onEdit={canEdit ? handleEdit : undefined}
        onDelete={canDelete ? handleDelete : undefined}
        onRefresh={refetch}
        pagination={{
          page: meta?.current_page ?? 1,
          pageSize: meta?.per_page ?? 10,
          total: meta?.total ?? 0,
          onPageChange: (page) => {
            handleGenericFilterChange("page", page, setFiltersData);
          },
          onPageSizeChange: (pageSize) => {
            handleGenericFilterChange("perPage", pageSize, setFiltersData);
          },
        }}
        onChangeChurch={(churchId) => {
          handleGenericFilterChange("church_id", churchId, setFiltersData);
        }}
        toolbar={
          <PermissionGuard permissions={[PERMISSIONS.INCOMES.CREATE]}>
            <Button variant="link" asChild>
              <Link href="/finances/income-categories">
                {t("incomes.table.categories_link")}
              </Link>
            </Button>
            <FormMultiple />
            <IncomeFormDialog
              isOpen={isDialogOpen}
              onOpenChange={setIsDialogOpen}
              form={form}
              onSubmit={onSubmit}
              selectedIncome={selectedIncome}
              onReset={handleReset}
              incomeCategories={incomeCategories}
            />
          </PermissionGuard>
        }
        actions={billingSoftware === "siigo" ? customActions : undefined}
        enableSelection={false}
        enableSorting={true}
        emptyMessage={t("incomes.table.empty_message")}
        showConfirmOnDelete={true}
      />
      <SiigoIdentificationDialog
        open={Boolean(siigoTargetIncome)}
        onOpenChange={(open) => !open && setSiigoTargetIncome(null)}
        mode="customer"
        defaultIdentification={
          siigoTargetIncome?.attributes.memeber?.data?.document_number ?? ""
        }
        isPending={sendingSiigo}
        onConfirm={handleSendToSiigo}
      />
    </div>
  );
}
