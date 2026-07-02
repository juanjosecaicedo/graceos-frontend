import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useSiigoCustomers } from "../hooks/useSiigoCustomers";
import { DataTable } from "@/components/data-table";
import { ColumnDef } from "@tanstack/react-table";
import { RefreshCcw, Download, RefreshCw } from "lucide-react";
import { useCommercialUsersMutations } from "../hooks/useCommercialUsersMutations";
import type { SiigoCustomerRow } from "../api-client/siigo-customers";

export function SiigoImportDialog() {
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState(1);
  const { customers, isLoading, refetch } = useSiigoCustomers(page, 10);
  const { create, syncFromSiigo } = useCommercialUsersMutations();

  const handleImport = (siigoCustomer: SiigoCustomerRow) => {
    const name = Array.isArray(siigoCustomer.name)
      ? siigoCustomer.name.join(" ")
      : siigoCustomer.name;

    const person_type = siigoCustomer.person_type === "Person"
      ? "Persona natural"
      : "Persona jurídica";

    const business_partner_type = siigoCustomer.type === "Customer"
      ? "Cliente"
      : siigoCustomer.type === "Supplier"
        ? "Proveedor"
        : "Proveedor y Cliente";

    create.mutate({
      document_type: "Cédula de ciudadanía",
      document: siigoCustomer.identification,
      name,
      commercial_name: siigoCustomer.commercial_name || "",
      person_type,
      business_partner_type,
      sector: "Comercial",
      address: siigoCustomer.address?.address || "No especificada",
      city: siigoCustomer.address?.city?.city_name || "Desconocida",
      state: siigoCustomer.address?.city?.state_name || "Desconocido",
      country: siigoCustomer.address?.city?.country_name || "Colombia",
      phone: siigoCustomer.phones?.[0]?.number || "0000000",
      email: siigoCustomer.contacts?.[0]?.email || "sin@correo.com",
    });
  };

  const columns: ColumnDef<SiigoCustomerRow>[] = [
    {
      accessorKey: "identification",
      header: "Identificación",
    },
    {
      accessorKey: "name",
      header: "Nombre",
      cell: ({ row }) => {
        const name = row.original.name;
        return Array.isArray(name) ? name.join(" ") : name;
      },
    },
    {
      accessorKey: "type",
      header: "Tipo",
    },
    {
      id: "actions",
      cell: ({ row }) => (
        <Button
          size="sm"
          variant="outline"
          onClick={() => handleImport(row.original)}
        >
          <Download className="h-4 w-4 mr-2" />
          Importar
        </Button>
      ),
    },
  ];

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <RefreshCcw className="h-4 w-4 mr-2" />
          Importar de Siigo
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Importar Clientes de Siigo</DialogTitle>
          <DialogDescription>
            Importa clientes individuales o sincroniza todos desde tu cuenta de Siigo.
          </DialogDescription>
        </DialogHeader>

        <div className="flex justify-end mb-2">
          <Button
            variant="default"
            onClick={() => syncFromSiigo.mutate()}
            disabled={syncFromSiigo.isPending}
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            {syncFromSiigo.isPending ? "Sincronizando..." : "Sincronizar todos"}
          </Button>
        </div>

        <DataTable
          columns={columns}
          data={customers?.results || []}
          loading={isLoading}
          pagination={{
            page: page,
            pageSize: 10,
            total: customers?.total || 0,
            onPageChange: setPage,
            onPageSizeChange: () => { },
          }}
          onRefresh={refetch}
          searchPlaceholder="Buscar en Siigo..."
        />
      </DialogContent>
    </Dialog>
  );
}
