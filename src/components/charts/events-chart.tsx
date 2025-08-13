"use client"

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import {EventsByMonthChart} from "@/types/statistics";

const data = [
  { month: "Enero", events: 4 },
  { month: "Febrero", events: 5 },
  { month: "Marzo", events: 3 },
  { month: "Abril", events: 6 },
  { month: "Mayo", events: 5 },
  { month: "Junio", events: 7 },
]

interface Props {
  eventsByMonthChart: EventsByMonthChart[]
}

export function EventsChart({eventsByMonthChart}: Props) {
  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={eventsByMonthChart} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="monthName" />
          <YAxis />
          <Tooltip formatter={(value) => [`${value} eventos`, "Cantidad"]} />
          <Bar dataKey="events" fill="#F97316" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export default EventsChart
