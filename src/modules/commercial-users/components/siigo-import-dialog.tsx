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
import { RefreshCcw, Download } from "lucide-react";
import { useCommercialUsersMutations } from "../hooks/useCommercialUsersMutations";

export function SiigoImportDialog() {
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState(1);
  const { customers, isLoading, refetch } = useSiigoCustomers(page, 10);
  const { create } = useCommercialUsersMutations();

  const handleImport = (siigoCustomer: any) => {
    // Map Siigo customer to local Commercial User format
    const name = Array.isArray(siigoCustomer.name)
      ? siigoCustomer.name.join(" ")
      : siigoCustomer.name;

    const personType = siigoCustomer.person_type === "Person"
      ? "Persona natural"
      : "Persona jurídica";

    const businessPartnerType = siigoCustomer.type === "Customer"
      ? "Cliente"
      : siigoCustomer.type === "Supplier"
        ? "Proveedor"
        : "Proveedor y Cliente";

    create.mutate({
      documentType: "Cédula de ciudadanía", // Fallback, could be mapped if we knew Siigo id_type mapping
      document: siigoCustomer.identification,
      name: name,
      commercialName: siigoCustomer.commercial_name || "",
      personType: personType as any,
      businessPartnerType: businessPartnerType as any,
      sector: "Comercial", // Fallback
      address: siigoCustomer.address?.address || "No especificada",
      city: siigoCustomer.address?.city?.city_name || "Desconocida",
      state: siigoCustomer.address?.city?.state_name || "Desconocido",
      country: siigoCustomer.address?.city?.country_name || "Colombia",
      phone: siigoCustomer.phones?.[0]?.number || "0000000",
      email: siigoCustomer.contacts?.[0]?.email || "sin@correo.com",
    });
  };

  const columns: ColumnDef<any>[] = [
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
            Selecciona los clientes de tu cuenta de Siigo para guardarlos en el sistema local.
          </DialogDescription>
        </DialogHeader>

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
