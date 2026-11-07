"use client";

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
import { useTranslation } from "@/context/i18n-context";
import { useSiigoCustomers } from "../hooks/useSiigoCustomers";
import { DataTable } from "@/components/data-table";
import { ColumnDef } from "@tanstack/react-table";
import { RefreshCcw, Download, RefreshCw } from "lucide-react";
import { useCommercialUsersMutations } from "../hooks/useCommercialUsersMutations";
import type { SiigoCustomerRow } from "../api-client/siigo-customers";
import { cn } from "@/lib/utils";

export function SiigoImportDialog() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState(1);
  const { customers, isLoading, refetch } = useSiigoCustomers(page, 10);
  const { create, syncFromSiigo } = useCommercialUsersMutations();

  const handleImport = (siigoCustomer: SiigoCustomerRow) => {
    const name = Array.isArray(siigoCustomer.name)
      ? siigoCustomer.name.join(" ")
      : siigoCustomer.name;

    const person_type = siigoCustomer.person_type === "Person"
      ? "Natural person"
      : "Legal person";

    const business_partner_type = siigoCustomer.type === "Customer"
      ? "Client"
      : siigoCustomer.type === "Supplier"
        ? "Supplier"
        : "Supplier and Client";

    create.mutate({
      document_type: person_type === "Legal person" ? "NIT" : "CC",
      document: siigoCustomer.identification,
      name: name.slice(0, 50),
      commercial_name: siigoCustomer.commercial_name || "",
      person_type,
      business_partner_type,
      sector: "Commercial",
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
      header: t("commercial_users.columns.identification"),
    },
    {
      accessorKey: "name",
      header: t("commercial_users.columns.name"),
      cell: ({ row }) => {
        const name = row.original.name;
        return Array.isArray(name) ? name.join(" ") : name;
      },
    },
    {
      accessorKey: "type",
      header: t("commercial_users.columns.type"),
    },
    {
      id: "actions",
      cell: ({ row }) => (
        <Button
          size="sm"
          variant="outline"
          aria-label={t("commercial_users.siigo.import_customer")}
          onClick={() => handleImport(row.original)}
        >
          <Download className="h-4 w-4 mr-2" aria-hidden="true" />
          {t("commercial_users.siigo.import")}
        </Button>
      ),
    },
  ];

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" aria-label={t("commercial_users.siigo.import_from_siigo")}>
          <RefreshCcw className="h-4 w-4 mr-2" aria-hidden="true" />
          {t("commercial_users.siigo.import_from_siigo")}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto" aria-describedby="siigo-import-description">
        <DialogHeader>
          <DialogTitle>{t("commercial_users.siigo.dialog_title")}</DialogTitle>
          <DialogDescription id="siigo-import-description">
            {t("commercial_users.siigo.dialog_description")}
          </DialogDescription>
        </DialogHeader>

        <div className="flex justify-end mb-2">
          <Button
            variant="default"
            onClick={() => syncFromSiigo.mutate()}
            disabled={syncFromSiigo.isPending}
            aria-label={syncFromSiigo.isPending ? t("commercial_users.siigo.syncing") : t("commercial_users.siigo.sync_all")}
          >
            <RefreshCw className={cn("h-4 w-4 mr-2", syncFromSiigo.isPending && "animate-spin")} aria-hidden="true" />
            {syncFromSiigo.isPending ? t("commercial_users.siigo.syncing") : t("commercial_users.siigo.sync_all")}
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
          searchPlaceholder={t("commercial_users.siigo.search_placeholder")}
        />
      </DialogContent>
    </Dialog>
  );
}
