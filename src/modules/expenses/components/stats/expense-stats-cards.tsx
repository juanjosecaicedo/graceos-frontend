'use client'

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Receipt, Calendar, AlertCircle } from "lucide-react"
import { formatCurrency } from "@/lib/helpers"
import { useExpensesStats } from "../../hooks/useExpensesQueries"

interface StatsCardsProps {
  churchId?: number
  year?: number
}

export function ExpenseStatsCards({ churchId, year }: StatsCardsProps) {
  const { data, isLoading } = useExpensesStats({ churchId, year })

  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Cargando...</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-8 bg-muted animate-pulse rounded"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (!data?.data) return null

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total de Gastos</CardTitle>
          <Receipt className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-red-600">
            {formatCurrency(data.data.total_all_time)}
          </div>
          <p className="text-xs text-muted-foreground mt-1">Todos los registros</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Mes Actual</CardTitle>
          <Calendar className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {formatCurrency(data.data.current_month.total)}
          </div>
          <p className="text-xs text-muted-foreground mt-1">Gastos del mes en curso</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Registros del Mes</CardTitle>
          <AlertCircle className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{data.data.current_month.count}</div>
          <p className="text-xs text-muted-foreground mt-1">
            {data.data.current_month.count === 1 ? 'gasto registrado' : 'gastos registrados'}
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
