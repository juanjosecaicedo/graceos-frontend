import { useMemo, useState } from "react";
import { PermissionGuard, usePermissions } from "@/components/auth/permission-guard";
import { clearPrice, handleGenericFilterChange } from "@/lib/utils";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { IncomeFormData, incomeSchema } from "@/modules/incomes/validations";
import { DataTable } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Filters, IncomeResource } from "@/modules/incomes/types/incomes";
import { useIncomes } from "@/modules/incomes/hooks/useIncomeQueries";
import { useIncomesMutations } from "@/modules/incomes/hooks/useIncomesMutations";
import FormMultiple from "./form-multiple";
import { IncomeStatsCards } from "./stats/income-stats-cards";
import { incomeColumns } from "./income-columns";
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

export default function IncomesContent() {
  const { get } = useSettings();
  const billingSoftware = get<string>("finance_billing_software");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedIncome, setSelectedIncome] = useState<IncomeResource | null>(null);
  const permissions = usePermissions();
  const canEdit = permissions.hasPermission("edit_incomes");
  const canDelete = permissions.hasPermission("delete_incomes");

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
    [categoriesData]
  );

  const { create, update, destroy, isLoading } = useIncomesMutations();

  const form = useForm({
    resolver: zodResolver(incomeSchema),
    defaultValues: {
      name: "",
      amount: 0,
      donor: "",
      date: new Date(),
    },
  });

  const onSubmit = async (data: IncomeFormData) => {
    if (!selectedIncome) {
      create.mutate(data, {
        onSuccess: () => {
          form.reset();
          setIsDialogOpen(false);
          setSelectedIncome(null);
        },
      });
    } else {
      update.mutate(
        { id: selectedIncome.id, ...data },
        {
          onSuccess: () => {
            form.reset();
            setIsDialogOpen(false);
            setSelectedIncome(null);
          },
        }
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

  const handleSendToSiigo = async (income: IncomeResource) => {
    try {
      const response = await fetch(`/api/finances/incomes/${income.id}/send-siigo`, {
        method: "POST",
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Error al enviar a Siigo");
      }
      toast.success("Ingreso enviado a Siigo correctamente");
      refetch();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Error al enviar a Siigo");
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
        <Button variant="ghost" size="sm">
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Acciones</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {billingSoftware === "siigo" && (
          <DropdownMenuItem onClick={() => handleSendToSiigo(income)}>
            <Send className="mr-2 h-4 w-4" />
            Enviar a Siigo
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );

  return (
    <div>
      <IncomeStatsCards church_id={filtersData.church_id} />
      <DataTable
        columns={incomeColumns}
        data={incomes}
        searchKey="attributes.name"
        searchPlaceholder="Buscar por nombre del ingreso..."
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
          <PermissionGuard permissions={["create_incomes"]}>
            <Button variant="link" asChild>
              <Link href="/finances/income-categories">Categorías de Ingresos</Link>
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
        actions={customActions}
        enableSelection={false}
        enableSorting={true}
        emptyMessage="No se encontraron ingresos."
        showConfirmOnDelete={true}
      />
    </div>
  );
}
