import { ColumnDef } from "@tanstack/react-table";
import { CommercialUserResource } from "../types/commercial-users";
import { TFunction } from "@/context/i18n-context";

export function getCommercialUsersColumns(t: TFunction): ColumnDef<CommercialUserResource>[] {
  return [
    {
      id: "name",
      accessorFn: (row) => row.attributes.name,
      header: t("commercial_users.columns.name"),
    },
    {
      id: "commercial_name",
      accessorFn: (row) => row.attributes.commercial_name,
      header: t("commercial_users.columns.commercial_name"),
    },
    {
      id: "document_type",
      accessorFn: (row) => row.attributes.document_type,
      header: t("commercial_users.columns.document_type"),
    },
    {
      id: "document",
      accessorFn: (row) => row.attributes.document,
      header: t("commercial_users.columns.document"),
    },
    {
      id: "sector",
      accessorFn: (row) => row.attributes.sector,
      header: t("commercial_users.columns.sector"),
    },
    {
      id: "person_type",
      accessorFn: (row) => row.attributes.person_type,
      header: t("commercial_users.columns.person_type"),
    },
    {
      id: "business_partner_type",
      accessorFn: (row) => row.attributes.business_partner_type,
      header: t("commercial_users.columns.business_partner_type"),
    },
    {
      id: "phones",
      header: t("commercial_users.columns.phones"),
      cell: ({ row }) => {
        const contact = row.original.attributes.contact_information?.data?.attributes;
        return (
          <>
            {contact?.phone}{" "}
            {contact?.phone2 && <span>({contact.phone2})</span>}
          </>
        );
      },
    },
    {
      id: "email",
      header: t("commercial_users.columns.email"),
      cell: ({ row }) => row.original.attributes.contact_information?.data?.attributes.email,
    },
    {
      id: "metadata",
      header: t("commercial_users.columns.metadata"),
      cell: ({ row }) => {
        const { created_at, updated_at } = row.original.attributes;
        return (
          <div className="flex flex-col text-sm text-muted-foreground whitespace-nowrap">
            <span>{t("commercial_users.created_at", { date: created_at })}</span>
            <span>{t("commercial_users.updated_at", { date: updated_at })}</span>
          </div>
        );
      },
    },
  ];
}

