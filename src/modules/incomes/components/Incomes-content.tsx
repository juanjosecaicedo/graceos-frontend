import { useEffect, useMemo, useState } from "react";
import { PermissionGuard, usePermissions } from "@/components/auth/permission-guard";
import { useToast } from "@/hooks/use-toast";
import { clearPrice, handleGenericFilterChange } from "@/lib/utils";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { IncomeFormData, incomeSchema } from "@/modules/incomes/validations";
import { DataTable } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Filters, Income } from "@/modules/incomes/types/incomes"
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

export default function IncomesContent() {
  const { get } = useSettings();
  const billingSoftware = get<string>('finance_billing_software');
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [incomeCategories, setIncomeCategories] = useState<{ id: number, name: string }[]>([])
  const [loading, setLoading] = useState<boolean>(false)
  const [selectedIncome, setSelectedIncome] = useState<Income | null>(null)
  const permissions = usePermissions()
  const canEdit = permissions.hasPermission('edit_incomes')
  const canDelete = permissions.hasPermission('delete_incomes')

  const [filtersData, setFiltersData] = useState<Filters>({
    search: '',
    page: 1,
    perPage: 10,
  })

  const { data, isLoading: incomesLoading, refetch } = useIncomes(filtersData)
  const incomes = useMemo(() => data?.data || [], [data])
  const pagination = useMemo(() => ({
    page: data?.page || 1,
    pageSize: data?.perPage || 10,
    total: data?.total || 0,
  }), [incomes])

  const { create, update, destroy, isLoading } = useIncomesMutations()

  const { toast } = useToast()

  const fetchIncomeCategories = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams({
        perPage: "100",
      })

      const response = await fetch(`/api/finances/incomes/categories?${params}`)
      if (!response.ok) {
        throw new Error('Error al obtener las categorías de ingresos')
      }
      const data = await response.json()
      if (data.error) {
        throw new Error(data.error)
      }
      setIncomeCategories(data.data)
    } catch (e) {
      toast({
        title: 'Error',
        description: e instanceof Error ? e.message : 'Error desconocido al obtener las categorías de ingresos',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchIncomeCategories()

  }, []);

  const form = useForm({
    resolver: zodResolver(incomeSchema),
    defaultValues: {
      name: '',
      amount: 0,
      donor: '',
      date: new Date(),// Default to today
    }
  })

  const onSubmit = async (data: IncomeFormData) => {
    try {
      setLoading(true)
      if (!selectedIncome) {
        create.mutate(data)

      } else {
        update.mutate({
          id: selectedIncome.id,
          ...data
        })
      }
      form.reset()

    } catch (e) {
      toast({
        title: 'Error',
        description: e instanceof Error ? e.message : 'Error desconocido al guardar el ingreso',
        variant: 'destructive',
      })
    } finally {
      setIsDialogOpen(false)
      setSelectedIncome(null)
      setLoading(false)
    }

  }

  const handleEdit = (income: Income) => {
    setSelectedIncome(income)
    form.reset({
      name: income.name,
      amount: clearPrice(income.amount),
      donor: income.donor,
      date: new Date(income.date),
      categoryId: income.categoryId,
      memberId: income.memberId,
      churchId: income.churchId,
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (id: string | number) => {
    destroy.mutate(id)
    setSelectedIncome(null)
  }

  const handleSendToSiigo = async (income: Income) => {
    try {
      const response = await fetch(`/api/finances/incomes/${income.id}/send-siigo`, {
        method: 'POST',
      })
      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Error al enviar a Siigo')
      }

      toast({
        title: 'Éxito',
        description: 'Ingreso enviado a Siigo correctamente',
      })
      refetch()
    } catch (e) {
      toast({
        title: 'Error',
        description: e instanceof Error ? e.message : 'Error desconocido al enviar a Siigo',
        variant: 'destructive',
      })
    }
  }

  const handleReset = () => {
    setSelectedIncome(null)
    form.reset()
  }

  const isLoadingData = incomesLoading || loading

  const customActions = (income: Income) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm">
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Acciones</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {billingSoftware === 'siigo' && (
          <DropdownMenuItem onClick={() => handleSendToSiigo(income)}>
            <Send className="mr-2 h-4 w-4" />
            Enviar a Siigo
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )

  return (
    <div>
      <IncomeStatsCards />
      <DataTable
        columns={incomeColumns}
        data={incomes}
        searchKey="name"
        searchPlaceholder="Buscar por nombre del ingreso..."
        filters={[]}
        loading={isLoadingData}
        onEdit={canEdit ? handleEdit : undefined}
        onDelete={canDelete ? handleDelete : undefined}
        onRefresh={refetch}
        pagination={{
          ...pagination,
          onPageChange: (page) => {
            handleGenericFilterChange('page', page, setFiltersData)
          },
          onPageSizeChange: (pageSize) => {
            handleGenericFilterChange('perPage', pageSize, setFiltersData)
          }
        }}
        onChangeChurch={(churchId) => {
          handleGenericFilterChange('churchId', churchId, setFiltersData)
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
  )
}

