"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DollarSign, TrendingUp, Calendar } from "lucide-react"
import { useIncomeStats } from "../../hooks/useIncomeQueries"
import { formatPrice } from "@/lib/utils"

interface StatsCardsProps {
  churchId?: number
  year?: number
}

export function IncomeStatsCards({ churchId, year }: StatsCardsProps) {
  const { data, isLoading } = useIncomeStats({ churchId, year })

  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-3 mb-5">
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Cargando...</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-8 bg-muted animate-pulse rounded" />
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (!data?.data) return null

  return (
    <div className="grid gap-4 md:grid-cols-3 mb-5">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total de Ingresos</CardTitle>
          <DollarSign className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-green-600">
            {formatPrice(data.data.total_all_time)}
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
          <div className="text-2xl font-bold">{formatPrice(data.data.current_month.total)}</div>
          <p className="text-xs text-muted-foreground mt-1">Ingresos del mes en curso</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Registros del Mes</CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{data.data.current_month.count}</div>
          <p className="text-xs text-muted-foreground mt-1">
            {data.data.current_month.count === 1 ? "registro" : "registros"} este mes
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
