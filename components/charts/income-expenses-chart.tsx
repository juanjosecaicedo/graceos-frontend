"use client"

import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"

const data = [
  { month: "Ene", income: 12000, expense: 8000 },
  { month: "Feb", income: 13500, expense: 7200 },
  { month: "Mar", income: 12800, expense: 9100 },
  { month: "Abr", income: 15000, expense: 9400 },
  { month: "May", income: 14200, expense: 8700 },
  { month: "Jun", income: 16100, expense: 9900 },
]

export function IncomeExpensesChart() {
  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="month" />
          <YAxis />
          <Tooltip
            formatter={(value, name) => [`$${value.toLocaleString()}`, name === "income" ? "Ingresos" : "Gastos"]}
          />
          <Legend />
          <Bar dataKey="income" name="Ingresos" fill="#10B981" />
          <Bar dataKey="expense" name="Gastos" fill="#EF4444" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export default IncomeExpensesChart
