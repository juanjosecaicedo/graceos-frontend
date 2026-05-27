"use client"

import { useEffect, useMemo, useState } from "react"
import { ProtectedRoute } from "@/components/auth/protected-route"
import { DataTable, type DataTableFilter } from "@/components/data-table"
import type { ColumnDef } from "@tanstack/react-table"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { useBreadcrumbs } from "@/context/BreadcrumbContext";
import { dateToString } from "@/lib/time-utils";
import type { AuditLogResource, AuditLogsCollection } from "@/types/auditLgs";

function AuditLogsPageContent() {
  const [logs, setLogs] = useState<AuditLogResource[]>([])
  const [loading, setLoading] = useState(false)
  const [total, setTotal] = useState(0)

  const [action, setAction] = useState("all")
  const [entity, setEntity] = useState("all")
  const [success, setSuccess] = useState("all")
  const [dateFrom, setDateFrom] = useState("")
  const [dateTo, setDateTo] = useState("")

  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(10)

  const { toast } = useToast()

  const columns: ColumnDef<AuditLogResource>[] = useMemo(() => [
    {
      accessorKey: "attributes.action",
      header: "Acción",
      cell: ({ row }) => {
        const value = row.original.attributes.action
        if (value === "CREATED") return <Badge variant="default">CREÓ</Badge>
        if (value === "UPDATED") return <Badge variant="secondary">ACTUALIZÓ</Badge>
        if (value === "DELETED") return <Badge variant="destructive">ELIMINÓ</Badge>
        return <Badge variant="default">{value}</Badge>
      },
    },
    {
      accessorKey: "attributes.entity",
      header: "Entidad",
      cell: ({ row }) => {
        const { entity, entity_id } = row.original.attributes
        return (
          <div className="space-y-0.5">
            <div className="font-medium">{entity}</div>
            {entity_id ? (
              <div className="text-xs text-muted-foreground">ID: {entity_id}</div>
            ) : null}
          </div>
        )
      },
    },
    {
      accessorKey: "attributes.user",
      header: "Usuario",
      cell: ({ row }) => {
        const { user, user_id } = row.original.attributes
        const name = user?.data?.attributes?.name || (user_id ? `#${user_id}` : "—")
        const email = user?.data?.attributes?.email || "—"
        return (
          <div>
            <div className="font-medium">{name}</div>
            <span className="text-xs text-muted-foreground">{email}</span>
          </div>
        )
      },
    },
    {
      accessorKey: "attributes.success",
      header: "Resultado",
      cell: ({ row }) => (
        <Badge variant={row.original.attributes.success ? "default" : "destructive"}>
          {row.original.attributes.success ? "Éxito" : "Fallo"}
        </Badge>
      ),
    },
    {
      accessorKey: "attributes.created_at",
      header: "Fecha",
      cell: ({ row }) => {
        const { created_at, updated_at } = row.original.attributes
        return (
          <div className="flex-col">
            <div className="text-sm">{dateToString(updated_at)}</div>
            <div className="text-muted-foreground text-xs">{created_at}</div>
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
        { label: "Todas las acciones", value: "all" },
        { label: "Creó", value: "CREATED" },
        { label: "Actualizó", value: "UPDATED" },
        { label: "Eliminó", value: "DELETED" },
      ],
    },
    {
      key: "entity",
      label: "Entidad",
      value: entity,
      onChange: setEntity,
      options: [
        { label: "Todas las entidades", value: "all" },
        { label: "Usuarios", value: "User" },
        { label: "Eventos", value: "Event" },
        { label: "Roles", value: "Role" },
      ],
    },
    {
      key: "success",
      label: "Estado",
      value: success,
      onChange: setSuccess,
      options: [
        { label: "Todos los casos", value: "all" },
        { label: "Éxito", value: "true" },
        { label: "Fallo", value: "false" },
      ],
    },
  ]

  async function fetchLogs() {
    try {
      setLoading(true)
      const params = new URLSearchParams({
        page: String(page),
        per_page: String(perPage),
      })
      if (action !== "all") params.set("action", action)
      if (entity !== "all") params.set("entity", entity)
      if (success !== "all") params.set("success", success)
      if (dateFrom) params.set("date_from", dateFrom)
      if (dateTo) params.set("date_to", dateTo)
      params.set("fields[users]", "name,email")

      const res = await fetch(`/api/audit-logs?${params.toString()}`)
      if (!res.ok) throw new Error("No se pudo obtener los registros")
      const json: AuditLogsCollection = await res.json()
      setLogs(json.data)
      setTotal(json.meta.total)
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

  const { setBreadcrumbs } = useBreadcrumbs()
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
              <Input id="dateFrom" type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="dateTo">Hasta</Label>
              <Input id="dateTo" type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
            </div>
          </CardContent>
        </Card>
      </div>

      <DataTable
        columns={columns}
        data={logs}
        loading={loading}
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
      <AuditLogsPageContent />
    </ProtectedRoute>
  )
}
