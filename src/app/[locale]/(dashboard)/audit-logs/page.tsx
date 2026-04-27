"use client"

import {useEffect, useMemo, useState} from "react"
import {ProtectedRoute} from "@/components/auth/protected-route"
import {DataTable, type DataTableFilter} from "@/components/data-table"
import type {ColumnDef} from "@tanstack/react-table"
import {Badge} from "@/components/ui/badge"
import {Card, CardContent, CardHeader, CardTitle} from "@/components/ui/card"
import {Input} from "@/components/ui/input"
import {Label} from "@/components/ui/label"
import {useToast} from "@/hooks/use-toast"
import {useBreadcrumbs} from "@/context/BreadcrumbContext";
import {dateToString, getTimeAgo} from "@/lib/time-utils";

export interface AuditLog {
  id: number
  userId?: number | null
  user?: {
    email?: string | null
    fullName?: string | null
  } | null
  action: "CREATE" | "UPDATE" | "DELETE"
  entity: string
  entityId?: string | null
  description?: string | null
  metadata?: unknown
  ip?: string | null
  userAgent?: string | null
  success: boolean
  createdAt: string
}

interface PaginatedResponse<T> {
  data: T[]
  page: number
  perPage: number
  total: number
}

function formatDate(dateStr?: string) {
  if (!dateStr) return ""
  try {
    const d = new Date(dateStr)
    return new Intl.DateTimeFormat("es-ES", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(d)
  } catch {
    return dateStr
  }
}

function AuditLogsPageContent() {
  const [logs, setLogs] = useState<AuditLog[]>([])
  const [loading, setLoading] = useState(false)
  const [total, setTotal] = useState(0)

  // Query state
  const [search, setSearch] = useState("")
  const [action, setAction] = useState("all")
  const [entity, setEntity] = useState("all")
  const [success, setSuccess] = useState("all")
  const [dateFrom, setDateFrom] = useState("")
  const [dateTo, setDateTo] = useState("")

  // Pagination
  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(10)

  const {toast} = useToast()

  const columns: ColumnDef<AuditLog>[] = useMemo(() => [
    {
      accessorKey: "action",
      header: "Acción",
      cell: ({row}) => {
        const value = row.original.action
        if (value == "CREATE") return <Badge variant="default">CREÓ</Badge>
        if (value == "UPDATE") return <Badge variant="secondary">ACTUALIZÓ</Badge>
        if (value == "DELETE") return <Badge variant="destructive">ELIMINÓ</Badge>
        return <Badge variant="default">{value}</Badge>
      },
    },
    {
      accessorKey: "entity",
      header: "Entidad",
      cell: ({row}) => {
        const v = row.original
        return (
          <div className="space-y-0.5">
            <div className="font-medium">{v.entity}</div>
            {v.entityId ? (
              <div className="text-xs text-muted-foreground">ID: {v.entityId}</div>
            ) : null}
          </div>
        )
      },
    },
    {
      accessorKey: "user",
      header: "Usuario",
      cell: ({row}) => {
        const email = row.original.user?.email || (row.original.userId ? `#${row.original.userId}` : "—")
        const fullName = row.original.user?.fullName || "—"
        return (
          <div>
            <div className="font-medium">{fullName}</div>
            <span className="text-xs text-muted-foreground">{email}</span>
          </div>
        )
      },
    },
    {
      accessorKey: "description",
      header: "Descripción",
      cell: ({row}) => {
        const v = row.original.description
        return <span className="text-sm text-muted-foreground">{v || ""}</span>
      },
    },
    {
      accessorKey: "success",
      header: "Resultado",
      cell: ({row}) => (
        <Badge variant={row.original.success ? "default" : "destructive"}>
          {row.original.success ? "Éxito" : "Fallo"}
        </Badge>
      ),
    },
    {
      accessorKey: "createdAt",
      header: "Fecha",
      cell: ({row}) => {
        const {createdAt} = row.original
        return (
          <div className="flex-col">
            <div className="text-sm">{dateToString(createdAt)}</div>
            <div className="text-muted-foreground text-xs">{getTimeAgo(new Date(createdAt))}</div>
          </div>
        )
      },
    },
  ], [])

  const filters: DataTableFilter[] = [
    {
      key: "action",
      label: "Acción",
      value: action,
      onChange: setAction,
      options: [
        {label: "Todas las acciones", value: "all"},
        {label: "CREATE", value: "CREATE"},
        {label: "UPDATE", value: "UPDATE"},
        {label: "DELETE", value: "DELETE"},
      ],
    },
    {
      key: "entity",
      label: "Entidad",
      value: entity,
      onChange: setEntity,
      // Entities commonly used; user can still search free text
      options: [
        {label: "Todas las entidades", value: "all"},
        {label: "Usuarios", value: "users"},
        {label: "Eventos", value: "events"},
        {label: "Miembros", value: "members"},
        {label: "Roles", value: "roles"},
      ],
    },
    {
      key: "success",
      label: "Estado",
      value: success,
      onChange: setSuccess,
      options: [
        {label: "Todos los casos", value: "all"},
        {label: "Éxito", value: "true"},
        {label: "Fallo", value: "false"},
      ],
    },
  ]

  async function fetchLogs() {
    try {
      setLoading(true)
      const params = new URLSearchParams({
        page: String(page),
        perPage: String(perPage),
      })
      if (search) params.set("search", search)
      if (action !== "all") params.set("action", action)
      if (entity !== "all") params.set("entity", entity)
      if (success !== "all") params.set("success", success)
      if (dateFrom) params.set("dateFrom", dateFrom)
      if (dateTo) params.set("dateTo", dateTo)

      const res = await fetch(`/api/audit-logs?${params.toString()}`)
      if (!res.ok) throw new Error("No se pudo obtener los registros")
      const data: PaginatedResponse<AuditLog> = await res.json()
      setLogs(data.data)
      setTotal(data.total)
    } catch (e: any) {
      toast({
        title: "Error",
        description: e?.message || "No se pudieron cargar los registros",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLogs()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, perPage, action, entity, success, dateFrom, dateTo])

  // Note: search will debounce through DataTable's search input; but we can also watch it
  useEffect(() => {
    const t = setTimeout(() => {
      setPage(1)
      fetchLogs()
    }, 400)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search])

  const {setBreadcrumbs} = useBreadcrumbs()
  useEffect(() => {
    setBreadcrumbs([{
      label: "Auditoría",
    }])
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Registros de auditoría</h1>
          <p className="text-muted-foreground">Registro de actividades del sistema</p>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Registros totales</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{total}</div>
            <p className="text-xs text-muted-foreground">Histórico de auditoría</p>
          </CardContent>
        </Card>
        <Card className="">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Rango de fechas</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <Label htmlFor="dateFrom">Desde</Label>
              <Input id="dateFrom" type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)}/>
            </div>
            <div className="space-y-1">
              <Label htmlFor="dateTo">Hasta</Label>
              <Input id="dateTo" type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)}/>
            </div>
          </CardContent>
        </Card>
      </div>

      <DataTable
        columns={columns}
        data={logs}
        loading={loading}
        searchKey="description"
        searchPlaceholder="Buscar por descripción..."
        onRefresh={fetchLogs}
        filters={filters}
        pagination={{
          page,
          pageSize: perPage,
          total,
          onPageChange: setPage,
          onPageSizeChange: (n) => setPerPage(n),
        }}
        enableSelection={false}
        enableSorting={false}
        emptyMessage="No se encontraron registros."
      />
    </div>
  )
}

export default function AuditLogsPage() {
  return (
    <ProtectedRoute requiredPermissions={["view_audit_logs"]}>
      <AuditLogsPageContent/>
    </ProtectedRoute>
  )
}
