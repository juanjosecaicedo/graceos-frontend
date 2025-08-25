"use client"

import {Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis} from "recharts"
import {WeeklyAttendanceStat} from "@/types/statistics";

const data = [
  {service: "Domingo", attendees: 220},
  {service: "Miércoles", attendees: 140},
  {service: "Viernes", attendees: 175},
  {service: "Sábado", attendees: 190},
]

export function AttendanceChart(
  {
    weeklyAttendanceStats
  }: {
    weeklyAttendanceStats: WeeklyAttendanceStat[]
  }) {
  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={weeklyAttendanceStats} margin={{top: 20, right: 30, left: 20, bottom: 5}}>
          <defs>
            <linearGradient id="colorAttendees" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3"/>
          <XAxis dataKey="service"/>
          <YAxis/>
          <Tooltip formatter={(value) => [`${value} personas`, "Asistentes"]}/>
          <Area type="monotone" dataKey="attendees" stroke="#3B82F6" fillOpacity={1} fill="url(#colorAttendees)"/>
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

export default AttendanceChart
