'use client'

import { useMemo, useState } from "react";
import { DataTable } from "@/components/data-table";
import { PermissionGuard, usePermissions } from "@/components/auth/permission-guard";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ExpenseFormData,
  buildExpenseSchema,
} from "@/modules/expenses/validations";
import Link from "next/link";
import { handleGenericFilterChange } from "@/lib/utils";
import { ExpenseResource, Filters } from "@/modules/expenses/types/expenses";
import { ExpensesApi } from "@/modules/expenses/api-client/expenses";
import { useExpenses } from "../hooks/useExpensesQueries";
import { useExpensesMutations } from "../hooks/useExpensesMutations";
import { SiigoIdentificationDialog } from "@/components/finances/siigo-identification-dialog";
import { getExpenseColumns } from "./expense-columns";
import { ExpenseFormDialog } from "./expense-form-dialog";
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
import { useExpenseCategories } from "@/modules/expense-categories/hooks/useExpenseCategoriesQueries";
import { toast } from "sonner";
import { useTranslation } from "@/context/i18n-context";

export default function ExpensesContent() {
  const { t, locale } = useTranslation();
  const { get } = useSettings();
  const billingSoftware = get<string>("finance_billing_software");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState<ExpenseResource | null>(null);
  const [siigoTargetExpense, setSiigoTargetExpense] = useState<ExpenseResource | null>(null);
  const [sendingSiigo, setSendingSiigo] = useState(false);
  const permissions = usePermissions();
  const canEdit = permissions.hasPermission("edit_expenses");
  const canDelete = permissions.hasPermission("delete_expenses");

  const [filtersData, setFiltersData] = useState<Filters>({
    search: "",
    page: 1,
    perPage: 10,
  });

  const { data, isLoading: loadingExpenses, refetch } = useExpenses(filtersData);
  const { data: categoriesData } = useExpenseCategories({ perPage: 100 });

  const expenses = useMemo(() => data?.data ?? [], [data]);

  const expenseCategories = useMemo(
    () =>
      categoriesData?.data.map((c) => ({
        id: Number(c.id),
        name: c.attributes.name,
      })) ?? [],
    [categoriesData],
  );

  const pagination = useMemo(
    () => ({
      page: data?.meta?.current_page ?? 1,
      pageSize: data?.meta?.per_page ?? 10,
      total: data?.meta?.total ?? 0,
    }),
    [data],
  );

  const { create, update, destroy, isLoading: isLoadingExpensesMutations } = useExpensesMutations();

  const form = useForm<ExpenseFormData>({
    resolver: zodResolver(buildExpenseSchema(t)),
    defaultValues: {
      name: "",
      amount: 0,
      date: new Date(),
    },
  });

  const onSubmit = async (formData: ExpenseFormData) => {
    if (!selectedExpense) {
      create.mutate(formData);
    } else {
      update.mutate({ id: selectedExpense.id, ...formData });
    }
    form.reset();
    setIsDialogOpen(false);
    setSelectedExpense(null);
  };

  const handleEdit = (expense: ExpenseResource) => {
    setSelectedExpense(expense);
    form.reset({
      name: expense.attributes.name,
      amount: Number(expense.attributes.amount),
      date: new Date(expense.attributes.date),
      categoryId: expense.attributes.category_id,
      churchId: expense.attributes.church_id,
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string | number) => {
    destroy.mutate(id);
  };

  const handleSendToSiigo = async (identification: string) => {
    if (!siigoTargetExpense) return;
    setSendingSiigo(true);
    try {
      await ExpensesApi.sendToSiigo(siigoTargetExpense.id, {
        supplier_identification: identification,
      });
      toast.success(t("expenses.messages.siigo_send_success"));
      refetch();
    } catch (e) {
      toast.error(t("expenses.messages.siigo_send_error"), {
        description: e instanceof Error ? e.message : t("common.unknown_error"),
      });
      throw e;
    } finally {
      setSendingSiigo(false);
    }
  };

  const handleReset = () => {
    setSelectedExpense(null);
    form.reset({});
  };

  const isLoading = loadingExpenses || isLoadingExpensesMutations;

  const customActions = (expense: ExpenseResource) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm">
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>{t("expenses.table.actions")}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {billingSoftware === "siigo" && expense.attributes.status !== "sent" && (
          <DropdownMenuItem onClick={() => setSiigoTargetExpense(expense)}>
            <Send className="mr-2 h-4 w-4" />
            {t("expenses.table.send_to_siigo")}
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );

  return (
    <>
      <DataTable
        columns={getExpenseColumns(t, locale)}
        data={expenses}
        searchKey="attributes.name"
        searchPlaceholder={t("expenses.table.search_placeholder")}
        filters={[]}
        loading={isLoading}
        onEdit={canEdit ? handleEdit : undefined}
        onDelete={canDelete ? handleDelete : undefined}
        onRefresh={refetch}
        pagination={{
          ...pagination,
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
          <PermissionGuard permissions={["create_expenses"]}>
            <Button variant="link" asChild>
              <Link href="/finances/expense-categories">
                {t("expenses.table.categories_link")}
              </Link>
            </Button>
            <ExpenseFormDialog
              isOpen={isDialogOpen}
              onOpenChange={setIsDialogOpen}
              form={form}
              onSubmit={onSubmit}
              selectedExpense={selectedExpense}
              onReset={handleReset}
              expenseCategories={expenseCategories}
            />
          </PermissionGuard>
        }
        actions={customActions}
        enableSelection={false}
        enableSorting={true}
        emptyMessage={t("expenses.table.empty_message")}
        showConfirmOnDelete={true}
      />
      <SiigoIdentificationDialog
        open={Boolean(siigoTargetExpense)}
        onOpenChange={(open) => !open && setSiigoTargetExpense(null)}
        mode="supplier"
        isPending={sendingSiigo}
        onConfirm={handleSendToSiigo}
      />
    </>
  );
}
