"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DollarSign, TrendingUp, Calendar } from "lucide-react"
import { useIncomeStats } from "../../hooks/useIncomeQueries"
import { formatPrice } from "@/lib/utils"

interface StatsCardsProps {
  church_id?: number
}

export function IncomeStatsCards({ church_id }: StatsCardsProps) {
  const { data, isLoading } = useIncomeStats({ church_id })
  const meta = data?.meta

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

  if (!meta) return null

  return (
    <div className="grid gap-4 md:grid-cols-3 mb-5">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total de Ingresos</CardTitle>
          <DollarSign className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-green-600">
            {formatPrice(meta.total_revenue)}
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
          <div className="text-2xl font-bold">{formatPrice(meta.current_month)}</div>
          <p className="text-xs text-muted-foreground mt-1">Ingresos del mes en curso</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Registros del Mes</CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{meta.records_of_the_month}</div>
          <p className="text-xs text-muted-foreground mt-1">
            {meta.records_of_the_month === 1 ? "registro" : "registros"} este mes
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
