"use client"

import { useState, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Heart,
  TrendingUp,
  Users,
  Search,
  Droplets,
  Star,
  Calendar,
  ChurchIcon,
  UserCheck,
  Trophy,
  Flame,
} from "lucide-react"
import ChruchComboboxField from "@/components/Church"
import { useSpiritualTracking } from "@/modules/spiritual-tracking/hooks/useSpiritualTrackingQueries"
import { SpiritualTrackingAttributes, SpiritualTrackingResource } from "@/modules/spiritual-tracking/types"

const MAX_SCORE = 30

function getScoreLevel(score: number): { label: string; color: string; bg: string } {
  if (score >= 25) return { label: "Líder", color: "text-purple-700", bg: "bg-purple-100" }
  if (score >= 18) return { label: "Maduro", color: "text-green-700", bg: "bg-green-100" }
  if (score >= 10) return { label: "En Crecimiento", color: "text-yellow-700", bg: "bg-yellow-100" }
  return { label: "Nuevo Creyente", color: "text-blue-700", bg: "bg-blue-100" }
}

function getScoreColor(score: number): string {
  if (score >= 25) return "bg-purple-500"
  if (score >= 18) return "bg-green-500"
  if (score >= 10) return "bg-yellow-500"
  return "bg-blue-500"
}

interface BreakdownItem {
  key: keyof SpiritualTrackingAttributes["spiritual_breakdown"]
  label: string
  icon: React.ReactNode
  max: number
}

const breakdownItems: BreakdownItem[] = [
  { key: "seniority", label: "Antigüedad", icon: <Calendar className="h-3 w-3" />, max: 15 },
  { key: "baptized", label: "Bautismo", icon: <Droplets className="h-3 w-3" />, max: 5 },
  { key: "team", label: "Equipos", icon: <Users className="h-3 w-3" />, max: 5 },
  { key: "event_attendance", label: "Eventos", icon: <Star className="h-3 w-3" />, max: 5 },
  { key: "service_attendance", label: "Cultos", icon: <ChurchIcon className="h-3 w-3" />, max: 5 },
  { key: "pastor", label: "Pastor", icon: <UserCheck className="h-3 w-3" />, max: 5 },
  { key: "church_responsible", label: "Responsable", icon: <Trophy className="h-3 w-3" />, max: 5 },
]

function MemberCard({ member, rank }: { member: SpiritualTrackingResource; rank: number }) {
  const { attributes } = member
  const level = getScoreLevel(attributes.spiritual_score)
  const scorePercent = Math.min((attributes.spiritual_score / MAX_SCORE) * 100, 100)

  return (
    <Card className="hover:shadow-md transition-all duration-200 border-l-4" style={{ borderLeftColor: rank <= 3 ? (rank === 1 ? "#f59e0b" : rank === 2 ? "#9ca3af" : "#cd7c2f") : undefined }}>
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          {/* Rank badge */}
          <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${rank === 1 ? "bg-amber-100 text-amber-700" : rank === 2 ? "bg-gray-100 text-gray-600" : rank === 3 ? "bg-orange-100 text-orange-700" : "bg-muted text-muted-foreground"}`}>
            {rank <= 3 ? <Trophy className="h-4 w-4" /> : rank}
          </div>

          <div className="flex-1 min-w-0">
            {/* Name + status */}
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-semibold text-sm truncate">{attributes.full_name}</h3>
                {attributes.is_pastor && (
                  <Badge variant="outline" className="text-xs text-purple-700 border-purple-300 bg-purple-50">
                    Pastor
                  </Badge>
                )}
              </div>
              <div className="flex items-center gap-1.5 flex-shrink-0">
                <Badge className={`text-xs ${level.color} ${level.bg} border-0`}>{level.label}</Badge>
                <Badge
                  variant="outline"
                  className={`text-xs ${attributes.status === "active" ? "text-emerald-700 border-emerald-300 bg-emerald-50" : "text-gray-500 border-gray-300"}`}
                >
                  {attributes.status === "active" ? "Activo" : "Inactivo"}
                </Badge>
              </div>
            </div>

            {/* Score */}
            <div className="mt-2">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Flame className="h-3 w-3 text-orange-400" />
                  Puntuación espiritual
                </span>
                <span className="text-sm font-bold tabular-nums">{attributes.spiritual_score.toFixed(1)}</span>
              </div>
              <div className="relative h-2 rounded-full bg-muted overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${getScoreColor(attributes.spiritual_score)}`}
                  style={{ width: `${scorePercent}%` }}
                />
              </div>
            </div>

            {/* Breakdown pills */}
            <div className="mt-2.5 flex flex-wrap gap-1">
              {breakdownItems.map(({ key, label, icon }) => {
                const val = attributes.spiritual_breakdown[key]
                if (val === 0) return null
                return (
                  <span
                    key={key}
                    className="inline-flex items-center gap-1 text-xs px-1.5 py-0.5 rounded-md bg-muted text-muted-foreground"
                    title={label}
                  >
                    {icon}
                    <span>{label}: {val.toFixed(1)}</span>
                  </span>
                )
              })}
              {attributes.baptized && (
                <span className="inline-flex items-center gap-1 text-xs px-1.5 py-0.5 rounded-md bg-blue-50 text-blue-700">
                  <Droplets className="h-3 w-3" />
                  Bautizado
                </span>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function LoadingSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <Card key={i}>
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <Skeleton className="w-8 h-8 rounded-full flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="flex justify-between">
                  <Skeleton className="h-4 w-36" />
                  <Skeleton className="h-5 w-20" />
                </div>
                <Skeleton className="h-2 w-full" />
                <div className="flex gap-1">
                  <Skeleton className="h-5 w-20" />
                  <Skeleton className="h-5 w-16" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

export default function SpiritualTrackingPage() {
  const [church_id, setChurchId] = useState<number | null>(null)
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")

  const { data, isLoading, isFetching } = useSpiritualTracking(
    { church_id: church_id ?? undefined },
    { enabled: !!church_id }
  )

  const members = data?.data ?? []

  const filtered = useMemo(() => {
    return members.filter((m) => {
      const matchesSearch = m.attributes.full_name.toLowerCase().includes(search.toLowerCase())
      const matchesStatus = statusFilter === "all" || m.attributes.status === statusFilter
      return matchesSearch && matchesStatus
    })
  }, [members, search, statusFilter])

  const stats = useMemo(() => {
    const total = members.length
    const baptized = members.filter((m) => m.attributes.baptized).length
    const active = members.filter((m) => m.attributes.status === "active").length
    const avgScore = total > 0 ? members.reduce((acc, m) => acc + m.attributes.spiritual_score, 0) / total : 0
    return { total, baptized, active, avgScore }
  }, [members])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Seguimiento Espiritual</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Puntuación y crecimiento espiritual de los miembros
          </p>
        </div>
      </div>

      {/* Church selector */}
      <Card>
        <CardContent className="py-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground flex-shrink-0">
              <ChurchIcon className="h-4 w-4" />
              <span>Iglesia:</span>
            </div>
            <ChruchComboboxField
              type="openField"
              name="church_id"
              placeholder="Selecciona una iglesia..."
              emptyMessage="No hay iglesias disponibles"
              value={church_id}
              onChange={(val) => setChurchId(val ?? null)}
              className="w-full sm:w-72"
            />
            {church_id && (
              <span className="text-xs text-muted-foreground">
                {isFetching ? "Actualizando..." : `${stats.total} miembro${stats.total !== 1 ? "s" : ""}`}
              </span>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Empty state — no church selected */}
      {!church_id && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
            <ChurchIcon className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="font-semibold text-lg">Selecciona una iglesia</h3>
          <p className="text-muted-foreground text-sm mt-1 max-w-xs">
            Elige una iglesia para ver el seguimiento espiritual de sus miembros
          </p>
        </div>
      )}

      {church_id && (
        <>
          {/* Stats cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Miembros</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                {isLoading ? <Skeleton className="h-8 w-16" /> : <div className="text-2xl font-bold">{stats.total}</div>}
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Activos</CardTitle>
                <Heart className="h-4 w-4 text-emerald-500" />
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <Skeleton className="h-8 w-16" />
                ) : (
                  <div className="text-2xl font-bold text-emerald-600">{stats.active}</div>
                )}
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Bautizados</CardTitle>
                <Droplets className="h-4 w-4 text-blue-500" />
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <Skeleton className="h-8 w-16" />
                ) : (
                  <div className="text-2xl font-bold text-blue-600">{stats.baptized}</div>
                )}
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Puntuación Promedio</CardTitle>
                <TrendingUp className="h-4 w-4 text-orange-500" />
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <Skeleton className="h-8 w-16" />
                ) : (
                  <div className="text-2xl font-bold text-orange-600">{stats.avgScore.toFixed(1)}</div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por nombre..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-44">
                <SelectValue placeholder="Estado" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="active">Activos</SelectItem>
                <SelectItem value="inactive">Inactivos</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Score legend */}
          <div className="flex flex-wrap gap-2 text-xs">
            {[
              { label: "Nuevo Creyente", color: "bg-blue-100 text-blue-700", range: "0 – 10 pts" },
              { label: "En Crecimiento", color: "bg-yellow-100 text-yellow-700", range: "10 – 18 pts" },
              { label: "Maduro", color: "bg-green-100 text-green-700", range: "18 – 25 pts" },
              { label: "Líder", color: "bg-purple-100 text-purple-700", range: "25+ pts" },
            ].map(({ label, color, range }) => (
              <span key={label} className={`px-2 py-1 rounded-full ${color}`}>
                {label} <span className="opacity-60">({range})</span>
              </span>
            ))}
          </div>

          {/* Member list */}
          {isLoading ? (
            <LoadingSkeleton />
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <Heart className="h-10 w-10 text-muted-foreground mb-3" />
              <h3 className="font-semibold">Sin resultados</h3>
              <p className="text-muted-foreground text-sm mt-1">
                No se encontraron miembros con los filtros aplicados
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-xs text-muted-foreground">
                Mostrando {filtered.length} de {members.length} — ordenados por puntuación
              </p>
              {filtered.map((member, index) => (
                <MemberCard key={member.id} member={member} rank={index + 1} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
