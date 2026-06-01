"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Download, DollarSign, TrendingUp, TrendingDown } from "lucide-react"
import { useSearchParams } from "next/navigation";
import { cn, formatPrice } from "@/lib/utils";
import Donations from "@/app/[locale]/(dashboard)/finances/donations";
import { useBreadcrumbs } from "@/context/BreadcrumbContext";

interface Statistics {
  currentMonth: string
  lastMonth: string | null
  vsPreviousMonth: number
  totalMonth: string
  totalWeek: string
  totalYear: string
}

interface StIncomes extends Statistics {
  totalIncomesCurrentMonth: number
  growthPercentage: number
}

interface StatisticsResponse {
  incomes: StIncomes
  expenses: Statistics
  donations: Statistics
}

export default function FinancesPage() {
  const [statisticsResponse, setStatisticsResponse] = useState<StatisticsResponse | null>(null)
  const [reloadStatistics, setReloadStatistics] = useState<number>(0)
  const { setBreadcrumbs } = useBreadcrumbs()


  const searchParams = useSearchParams()
  const defaultTab = searchParams.get('tab') || 'incomes'

  const fetchStatistics = async () => {
    try {
      const response = await fetch("/api/finances/statistics")
      if (!response.ok) {
        throw new Error("Error al obtener las estadísticas")
      }
      const data = await response.json()
      setStatisticsResponse(data.data)
    } catch (e) {

    } finally {

    }
  }

  useEffect(() => {
    fetchStatistics()
  }, [reloadStatistics])

  useEffect(() => {
    setBreadcrumbs([
      { label: "Finanzas", href: "/finances" },
    ])
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Finanzas</h1>
          <p className="text-muted-foreground">Gestión de ingresos, gastos y donaciones de la iglesia</p>
        </div>
        <div className="flex gap-2 hidden">
          <Button variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Exportar
          </Button>
        </div>
      </div>

      {/* Resumen Financiero */}


      <div className="space-y-4">
        <Donations setReload={setReloadStatistics} />
      </div>
    </div>
  )
}
