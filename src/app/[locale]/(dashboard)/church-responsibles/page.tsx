"use client"

import { useEffect, useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Phone } from "lucide-react"
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable, DataTableFilter } from "@/components/data-table";
import { useToast } from "@/hooks/use-toast";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useChurchResponsibles } from "@/modules/churches/hooks/useChurchesQueries";
import type { ChurchResponsible } from "@/modules/churches/types";

export default function ChurchesPage() {
  const [filterType, setFilterType] = useState("all")
  const [filterStatus, setFilterStatus] = useState("all")

  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState<number>(10)

  const { toast } = useToast()

  const { data, isFetching: loading, error: fetchError, refetch } = useChurchResponsibles({
    perPage: pageSize,
    page: currentPage,
    type: filterType,
    status: filterStatus,
  })

  useEffect(() => {
    if (fetchError) {
      toast({
        title: "Error al obtener las iglesias",
        description: fetchError instanceof Error ? fetchError.message : "Error desconocido",
        variant: "destructive"
      })
    }
  }, [fetchError, toast])

  const churches = data?.data ?? []
  const totalPages = data?.total ?? 1

  const columns: ColumnDef<ChurchResponsible>[] = [
    {
      accessorKey: "responsible",
      header: "Responsable",
      cell: ({ row }) => {
        const { fullName, color, firstName, lastName } = row.original
        return (
          <div className="flex items-center space-x-2">
            <Avatar>
              <AvatarFallback style={{
                backgroundColor: color || "#ccc",
              }}>
                {firstName[0]}
                {lastName[0]}
              </AvatarFallback>
            </Avatar>
            <div className="font-semibold">{fullName}</div>
          </div>
        )
      }
    },
    {
      accessorKey: "churches",
      header: "Iglecias",
      cell: ({ row }) => {
        const { churches } = row.original
        return (
          <div className="flex flex-col items-start">
            {churches.split(',').map((church, index) => (
              <Badge key={index} variant="outline" className="text-sm mt-1">{church}</Badge>
            ))}
          </div>
        )
      }
    },
    {
      accessorKey: "email",
      header: "Email",
    },
    {
      accessorKey: "phone",
      header: "Teléfono",
      cell: ({ row }) => {
        const { phone } = row.original
        return (
          <div className="flex items-center gap-1">
            <Phone className="h-3 w-3 text-muted-foreground" />
            <span>{phone}</span>
          </div>
        )
      }
    },
  ]

  const filters: DataTableFilter[] = [
    {
      key: "status",
      label: "Estado",
      value: filterStatus,
      onChange: setFilterStatus,
      options: [
        { label: "Todos los estados", value: "all" },
        { label: "Activa", value: "activa" },
        { label: "En Desarrollo", value: "en_desarrollo" },
      ]
    },
    {
      key: "type",
      label: "Tipo",
      value: filterType,
      onChange: setFilterType,
      options: [
        { label: "Todos los tipos", value: "all" },
        { label: "Iglesia Hija", value: "iglesia_hija" },
        { label: "Célula", value: "celula" },
      ]
    }
  ]

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Responsables de Iglesias</h2>
          <p className="text-muted-foreground">Gestiona los pastores, líderes y coordinadores de la red</p>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={churches}
        filters={filters}
        searchKey="name"
        searchPlaceholder="Buscar por nombre..."
        loading={loading}
        onRefresh={refetch}
        pagination={{
          page: currentPage,
          pageSize: pageSize,
          total: totalPages,
          onPageChange: setCurrentPage,
          onPageSizeChange: (pageSize) => setPageSize(pageSize),
        }}

        showConfirmOnDelete={true}
        enableSelection={false}
        enableSorting={true}
      />

    </div>
  )
}
