"use client"

import { TrendingUp, TrendingDown } from "lucide-react"
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { Trend } from "../../types/stats"

// Tipos para los datos del gráfico
interface MonthlyData {
  month: string
  monthName: string
  total: number
  count: number
  avgAmount: number
}

interface IncomeTrendChartProps {
  churchIds?: number[]
  data: Trend[]
  isLoading: boolean
  months?: number
  title?: string
  description?: string
}

const chartConfig = {
  total: {
    label: "Ingresos",
    color: "hsl(var(--chart-1))",
  },
  count: {
    label: "Cantidad",
    color: "hsl(var(--chart-2))",
  },
} satisfies ChartConfig

// Función para formatear moneda
const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value)
}

// Función para formatear nombres de mes
const formatMonthName = (monthName: string) => {
  const [year, month] = monthName.split('-')
  const monthNames = [
    'Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun',
    'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'
  ]
  return `${monthNames[parseInt(month) - 1]} ${year}`
}

// Función para calcular la tendencia
const calculateTrend = (data: MonthlyData[]) => {
  if (data.length < 2) return { percentage: 0, direction: 'neutral' as const }

  const lastMonth = Number(data[data.length - 1].total)
  const previousMonth = Number(data[data.length - 2].total)

  if (previousMonth === 0) return { percentage: 0, direction: 'neutral' as const }

  const percentage = ((lastMonth - previousMonth) / previousMonth) * 100
  const direction = percentage >= 0 ? 'up' as const : 'down' as const

  return {
    percentage: Math.abs(Math.round(percentage * 100) / 100),
    direction
  }
}

export function IncomeTrendChart({
  churchIds,
  data,
  isLoading,
  months = 6,
  title = "Tendencia de Ingresos",
  description,
}: IncomeTrendChartProps) {


  const formattedData = data.map((item) => ({
    month: formatMonthName(item.monthName),
    monthName: item.monthName,
    total: item.total,
    count: item.count,
    avgAmount: item.avgAmount,
  }))

  const trend = calculateTrend(formattedData)

  // Generar descripción automática si no se proporciona
  const chartDescription = description || (() => {
    if (data.length === 0) return ''
    const firstMonth = data[0].month
    const lastMonth = data[data.length - 1].month
    return `${firstMonth} - ${lastMonth}`
  })()

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{chartDescription}</CardDescription>
        </CardHeader>
        <CardContent className="h-[300px] flex items-center justify-center">
          <div className="text-muted-foreground">Cargando datos...</div>
        </CardContent>
      </Card>
    )
  }

  if (data.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{chartDescription}</CardDescription>
        </CardHeader>
        <CardContent className="h-[300px] flex items-center justify-center">
          <div className="text-muted-foreground">No hay datos disponibles</div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{chartDescription}</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig}>
          <LineChart
            accessibilityLayer
            data={data}
            margin={{
              top: 20,
              left: 12,
              right: 12,
            }}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="month"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value) => value}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value) => {
                // Formato corto para el eje Y
                if (value >= 1000000) {
                  return `$${(value / 1000000).toFixed(1)}M`
                } else if (value >= 1000) {
                  return `$${(value / 1000).toFixed(0)}K`
                }
                return `$${value}`
              }}
            />
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  indicator="line"
                  labelFormatter={(_, payload) => {
                    if (payload && payload[0]) {
                      return payload[0].payload.month
                    }
                    return ''
                  }}
                  formatter={(value, name) => {
                    if (name === 'total') {
                      return [formatCurrency(Number(value)), 'Ingresos']
                    }
                    return [value, name]
                  }}
                />
              }
            />
            <Line
              dataKey="total"
              type="monotone"
              stroke="var(--color-total)"
              strokeWidth={2}
              dot={{
                fill: "var(--color-total)",
              }}
              activeDot={{
                r: 6,
              }}
            />
          </LineChart>
        </ChartContainer>
      </CardContent>
      <CardFooter className="flex-col items-start gap-2 text-sm">
        <div className="flex gap-2 leading-none font-medium">
          {trend.direction === 'up' ? (
            <>
              Crecimiento del {trend.percentage}% este mes{' '}
              <TrendingUp className="h-4 w-4 text-green-500" />
            </>
          ) : trend.direction === 'down' ? (
            <>
              Disminución del {trend.percentage}% este mes{' '}
              <TrendingDown className="h-4 w-4 text-red-500" />
            </>
          ) : (
            <>Sin cambios este mes</>
          )}
        </div>
        <div className="text-muted-foreground leading-none">
          Mostrando ingresos totales de los últimos {months} meses
        </div>
      </CardFooter>
    </Card>
  )
}