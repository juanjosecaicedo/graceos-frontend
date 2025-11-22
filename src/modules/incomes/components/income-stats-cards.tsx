
"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp, TrendingDown, DollarSign, Users, Calendar } from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import { useIncomeStats } from "../hooks/useIncomeQueries"

interface StatsCardsProps {
  churchIds?: number[]
}

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value)
}

export function IncomeStatsCards({ churchIds }: StatsCardsProps) {

  const { data, isLoading } = useIncomeStats()
  const stats = useMemo(() => data?.data, [data])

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

  return (
    <div className="mb-5">
      {stats && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total de Ingresos</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(stats?.totalAllTime)}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Todos los registros
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Mes Actual</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(stats.currentMonth.total)}</div>
              <div className="flex items-center gap-1 text-xs mt-1">
                {stats.currentMonth.comparison.trend === 'up' ? (
                  <>
                    <TrendingUp className="h-3 w-3 text-green-500" />
                    <span className="text-green-500">+{stats.currentMonth.comparison.percentageChange}%</span>
                  </>
                ) : stats.currentMonth.comparison.trend === 'down' ? (
                  <>
                    <TrendingDown className="h-3 w-3 text-red-500" />
                    <span className="text-red-500">{stats.currentMonth.comparison.percentageChange}%</span>
                  </>
                ) : (
                  <span className="text-muted-foreground">Sin cambios</span>
                )}
                <span className="text-muted-foreground ml-1">vs mes anterior</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Donaciones del Mes</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.currentMonth.count}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {stats.currentMonth.count === 1 ? 'registro' : 'registros'} este mes
              </p>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}