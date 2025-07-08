"use client"

import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"

const data = [
  { day: "Lunes", worship: 0, meetings: 2, counseling: 1, events: 0 },
  { day: "Martes", worship: 0, meetings: 1, counseling: 2, events: 0 },
  { day: "Miércoles", worship: 1, meetings: 1, counseling: 0, events: 0 },
  { day: "Jueves", worship: 0, meetings: 2, counseling: 1, events: 0 },
  { day: "Viernes", worship: 0, meetings: 1, counseling: 0, events: 1 },
  { day: "Sábado", worship: 1, meetings: 0, counseling: 0, events: 2 },
  { day: "Domingo", worship: 2, meetings: 0, counseling: 0, events: 1 },
]

export function WeeklyActivitiesChart() {
  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="day" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey="worship" stackId="a" name="Cultos" fill="#10B981" />
          <Bar dataKey="meetings" stackId="a" name="Reuniones" fill="#3B82F6" />
          <Bar dataKey="counseling" stackId="a" name="Consejería" fill="#F59E0B" />
          <Bar dataKey="events" stackId="a" name="Eventos" fill="#EF4444" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export default WeeklyActivitiesChart
