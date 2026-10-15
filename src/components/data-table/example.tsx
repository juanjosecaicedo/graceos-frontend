"use client";

import { useState } from "react";
import { DataTable, type DataTableFilter } from "./index";
import type { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

// Example data type
interface ExampleItem {
  id: number;
  name: string;
  email: string;
  status: "active" | "inactive" | "pending";
  role: string;
}

// Example data
const exampleData: ExampleItem[] = [
  {
    id: 1,
    name: "Juan Pérez",
    email: "juan@example.com",
    status: "active",
    role: "Admin",
  },
  {
    id: 2,
    name: "María García",
    email: "maria@example.com",
    status: "inactive",
    role: "User",
  },
  {
    id: 3,
    name: "Carlos López",
    email: "carlos@example.com",
    status: "pending",
    role: "Editor",
  },
];

export function DataTableExample() {
  const [data, setData] = useState<ExampleItem[]>(exampleData);
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");
  const [roleFilter, setRoleFilter] = useState("all");

  // Column definitions
  const columns: ColumnDef<ExampleItem>[] = [
    {
      accessorKey: "name",
      header: "Nombre",
      cell: ({ row }) => (
        <div className="font-medium">{row.getValue("name")}</div>
      ),
    },
    {
      accessorKey: "email",
      header: "Email",
      cell: ({ row }) => (
        <div className="text-sm text-muted-foreground">
          {row.getValue("email")}
        </div>
      ),
    },
    {
      accessorKey: "role",
      header: "Rol",
      cell: ({ row }) => (
        <Badge variant="outline">{row.getValue("role")}</Badge>
      ),
    },
    {
      accessorKey: "status",
      header: "Estado",
      cell: ({ row }) => {
        const status = row.getValue("status") as string;
        return (
          <Badge
            variant={
              status === "active"
                ? "default"
                : status === "inactive"
                  ? "destructive"
                  : "secondary"
            }
          >
            {status === "active"
              ? "Activo"
              : status === "inactive"
                ? "Inactivo"
                : "Pendiente"}
          </Badge>
        );
      },
    },
  ];

  // Filters configuration
  const filters: DataTableFilter[] = [
    {
      key: "status",
      label: "Filtrar por estado",
      value: statusFilter,
      onChange: setStatusFilter,
      options: [
        { label: "Todos los estados", value: "all" },
        { label: "Activo", value: "active" },
        { label: "Inactivo", value: "inactive" },
        { label: "Pendiente", value: "pending" },
      ],
    },
    {
      key: "role",
      label: "Filtrar por rol",
      value: roleFilter,
      onChange: setRoleFilter,
      options: [
        { label: "Todos los roles", value: "all" },
        { label: "Admin", value: "Admin" },
        { label: "User", value: "User" },
        { label: "Editor", value: "Editor" },
      ],
    },
  ];

  // Filter data based on selected filters
  const filteredData = data.filter((item) => {
    const matchesStatus =
      statusFilter === "all" || item.status === statusFilter;
    const matchesRole = roleFilter === "all" || item.role === roleFilter;
    return matchesStatus && matchesRole;
  });

  const handleEdit = (item: ExampleItem) => {
    console.log("Edit item:", item);
    // Implement edit logic here
  };

  const handleDelete = (id: string | number) => {
    setData((prev) => prev.filter((item) => item.id !== id));
  };

  const handleRefresh = () => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setLoading(false);
      console.log("Data refreshed");
    }, 1000);
  };

  return (
    <div className="container mx-auto py-10">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">DataTable Example</h1>
        <p className="text-muted-foreground">
          Ejemplo de uso del componente DataTable reutilizable
        </p>
      </div>

      <DataTable
        columns={columns}
        data={filteredData}
        searchKey="name"
        searchPlaceholder="Buscar por nombre..."
        filters={filters}
        loading={loading}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onRefresh={handleRefresh}
        toolbar={
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Nuevo Item
          </Button>
        }
        enableSelection={true}
        enableSorting={true}
        emptyMessage="No se encontraron elementos."
      />
    </div>
  );
}
