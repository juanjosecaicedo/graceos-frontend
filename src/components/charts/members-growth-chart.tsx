"use client"

import {Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis} from "recharts"
import {MemberGrowthChartData} from "@/types/statistics";

const data = [
  {month: "Enero", members: 320},
  {month: "Febrero", members: 335},
  {month: "Marzo", members: 350},
  {month: "Abril", members: 368},
  {month: "Mayo", members: 382},
  {month: "Junio", members: 400},
]

interface Props {
  memberGrowthChartData: MemberGrowthChartData
}

export function MembersGrowthChart({memberGrowthChartData}: Props) {
  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={memberGrowthChartData.chartData} margin={{top: 20, right: 30, left: 20, bottom: 5}}>
          <defs>
            <linearGradient id="colorMembers" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3"/>
          <XAxis dataKey="month"/>
          <YAxis/>
          <Tooltip formatter={(value) => [`${value} miembros`, "Total"]}/>
          <Area type="monotone" dataKey="members" stroke="#8B5CF6" fillOpacity={1} fill="url(#colorMembers)"/>
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

export default MembersGrowthChart
