"use client";

import { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { es, enUS } from "date-fns/locale";
import { Badge } from "@/components/ui/badge";
import { DonationCertificateResource } from "../types";

type TFn = (key: string) => string;

export function createDonationCertificateColumns(
  t: TFn,
  locale: string
): ColumnDef<DonationCertificateResource>[] {
  const dateFnsLocale = locale === "es" ? es : enUS;

  return [
    {
      accessorKey: "attributes.certificate_number",
      header: t("donation_certificates.columns.certificate_number"),
      cell: ({ row }) => (
        <span className="font-mono text-xs font-medium">
          {row.original.attributes.certificate_number}
        </span>
      ),
    },
    {
      accessorKey: "attributes.member_name",
      header: t("donation_certificates.columns.member"),
      cell: ({ row }) => (
        <span className="text-sm font-medium">
          {row.original.attributes.member_name ||
            `#${row.original.attributes.member_id}`}
        </span>
      ),
    },
    {
      accessorKey: "attributes.year",
      header: t("donation_certificates.columns.year"),
      cell: ({ row }) => (
        <Badge variant="outline">{row.original.attributes.year}</Badge>
      ),
    },
    {
      accessorKey: "attributes.total_amount",
      header: t("donation_certificates.columns.total_amount"),
      cell: ({ row }) => {
        const val = Number(row.original.attributes.total_amount || 0);
        return (
          <span className="font-semibold text-sm">
            ${val.toLocaleString(locale === "es" ? "es-CO" : "en-US")}
          </span>
        );
      },
    },
    {
      accessorKey: "attributes.sent_via",
      header: t("donation_certificates.columns.delivery"),
      cell: ({ row }) => {
        const { sent_via, sent_at } = row.original.attributes;
        if (!sent_via) return <span className="text-xs text-muted-foreground">—</span>;
        let dateStr = "";
        if (sent_at) {
          try {
            dateStr = format(new Date(sent_at), "dd MMM yyyy", { locale: dateFnsLocale });
          } catch {}
        }
        return (
          <div className="flex flex-col text-xs">
            <span className="font-medium uppercase">{sent_via}</span>
            {dateStr && <span className="text-muted-foreground">{dateStr}</span>}
          </div>
        );
      },
    },
    {
      accessorKey: "attributes.church_name",
      header: t("donation_certificates.columns.church"),
      cell: ({ row }) => (
        <span className="text-xs text-muted-foreground">
          {row.original.attributes.church_name || "—"}
        </span>
      ),
    },
  ];
}
