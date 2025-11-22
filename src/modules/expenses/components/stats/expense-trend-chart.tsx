'use client'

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

interface MonthlyData {
  month: string
  monthName: string
  total: number
  count: number
  avgAmount: number
}

interface ExpenseTrendChartProps {
  churchIds?: number[]
  data: Trend[]
  isLoading?: boolean
  months?: number
  title?: string
  description?: string
}

const chartConfig = {
  total: {
    label: "Gastos",
    color: "hsl(var(--chart-3))",
  },
} satisfies ChartConfig

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value)
}

const formatMonthName = (monthName: string) => {
  const [year, month] = monthName.split('-')
  const monthNames = [
    'Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun',
    'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'
  ]
  return `${monthNames[parseInt(month) - 1]} ${year}`
}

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

export function ExpenseTrendChart({
  churchIds,
  data,
  isLoading,
  months = 6,
  title = "Tendencia de Gastos",
  description,
}: ExpenseTrendChartProps) {

  const formattedData = data.map((item) => ({
    month: formatMonthName(item.monthName),
    monthName: item.monthName,
    total: item.total,
    count: item.count,
    avgAmount: item.avgAmount,
  }))

  const trend = calculateTrend(formattedData)

  const chartDescription = description || (() => {
    if (data.length === 0) return ''
    const firstMonth = data[0].monthName
    const lastMonth = data[data.length - 1].monthName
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
            data={formattedData}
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
                      return [formatCurrency(Number(value)), 'Gastos']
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
              Incremento del {trend.percentage}% este mes{' '}
              <TrendingUp className="h-4 w-4 text-red-500" />
            </>
          ) : trend.direction === 'down' ? (
            <>
              Reducción del {trend.percentage}% este mes{' '}
              <TrendingDown className="h-4 w-4 text-green-500" />
            </>
          ) : (
            <>Sin cambios este mes</>
          )}
        </div>
        <div className="text-muted-foreground leading-none">
          Mostrando gastos totales de los últimos {months} meses
        </div>
      </CardFooter>
    </Card>
  )
}