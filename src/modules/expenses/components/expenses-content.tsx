'use client'

import { useMemo, useState } from "react";
import { DataTable } from "@/components/data-table";
import { PermissionGuard, usePermissions } from "@/components/auth/permission-guard";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ExpenseFormData, expenseSchema } from "@/modules/expenses/validations";
import Link from "next/link";
import { handleGenericFilterChange } from "@/lib/utils";
import { ExpenseResource, Filters } from "@/modules/expenses/types/expenses";
import { useExpenses } from "../hooks/useExpensesQueries";
import { useExpensesMutations } from "../hooks/useExpensesMutations";
import { ExpenseStatsCards } from "./stats/expense-stats-cards";
import { expenseColumns } from "./expense-columns";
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


export default function ExpensesContent() {
  const { get } = useSettings();
  const billingSoftware = get<string>("finance_billing_software");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState<ExpenseResource | null>(null);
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
    [categoriesData]
  );

  const pagination = useMemo(
    () => ({
      page: data?.meta?.current_page ?? 1,
      pageSize: data?.meta?.per_page ?? 10,
      total: data?.meta?.total ?? 0,
    }),
    [data]
  );

  const { create, update, destroy, isLoading: isLoadingExpensesMutations } = useExpensesMutations();

  const form = useForm({
    resolver: zodResolver(expenseSchema),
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

  const handleSendToSiigo = async (expense: ExpenseResource) => {
    try {
      const response = await fetch(`/api/finances/expenses/${expense.id}/send-siigo`, {
        method: "POST",
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Error al enviar a Siigo");
      }

      toast.success("Gasto enviado a Siigo correctamente");
      refetch();
    } catch (e) {
      toast.error("Error al enviar a Siigo", {
        description: e instanceof Error ? e.message : "Error desconocido",
      });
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
        <DropdownMenuLabel>Acciones</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {billingSoftware === "siigo" && (
          <DropdownMenuItem onClick={() => handleSendToSiigo(expense)}>
            <Send className="mr-2 h-4 w-4" />
            Enviar a Siigo
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );

  return (
    <>
      <ExpenseStatsCards
        totalExpenses={data?.meta?.total_expenses}
        currentMonth={data?.meta?.current_month}
        recordsOfTheMonth={data?.meta?.records_of_the_month}
        isLoading={loadingExpenses}
      />
      <DataTable
        columns={expenseColumns}
        data={expenses}
        searchKey="attributes.name"
        searchPlaceholder="Buscar por nombre del gasto..."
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
              <Link href="/finances/expense-categories">Categorías de Gastos</Link>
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
        emptyMessage="No se encontraron gastos."
        showConfirmOnDelete={true}
      />
    </>
  );
}
