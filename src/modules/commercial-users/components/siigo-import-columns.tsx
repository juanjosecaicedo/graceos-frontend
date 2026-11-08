import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import type { SiigoCustomerRow } from "../api-client/siigo-customers";
import { TFunction } from "@/context/i18n-context";

interface SiigoImportColumnsProps {
  t: TFunction;
  onImport: (customer: SiigoCustomerRow) => void;
}

export function getSiigoImportColumns({
  t,
  onImport,
}: SiigoImportColumnsProps): ColumnDef<SiigoCustomerRow>[] {
  return [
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
          onClick={() => onImport(row.original)}
        >
          <Download className="h-4 w-4 mr-2" aria-hidden="true" />
          {t("commercial_users.siigo.import")}
        </Button>
      ),
    },
  ];
}

