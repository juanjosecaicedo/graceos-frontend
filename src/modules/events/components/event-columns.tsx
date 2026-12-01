import type { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Users } from "lucide-react";
import { EventResource } from "@/modules/events/types";
import { formatDateTime } from "@/lib/utils";
import { EventImageCell, EventTitleCell } from "./columns/EventMetaCells";
import {
  EventCapacityCell,
  EventLocationCell,
  EventPriceCell,
} from "./columns/EventLocationAndRegistrationCells";

export const getEventColumns = (t: (key: string) => string): ColumnDef<EventResource>[] => [
  {
    id: "image",
    header: t("events.table.columns.image") || "Imagen",
    cell: ({ row }) => (
      <EventImageCell
        url={row.original.attributes.file?.data?.attributes?.url}
        title={row.original.attributes.title}
      />
    ),
  },
  {
    id: "title",
    header: t("events.table.columns.title") || "Título",
    accessorFn: (row) => row.attributes.title,
    cell: ({ row }) => <EventTitleCell attr={row.original.attributes} t={t} />,
  },
  {
    id: "category",
    header: t("events.table.columns.category") || "Categoría",
    accessorFn: (row) => row.attributes.category,
    cell: ({ row }) => {
      const category = row.original.attributes.category;
      if (!category) return <span className="text-xs text-muted-foreground">-</span>;
      return (
        <Badge variant="outline" className="capitalize font-mono text-[11px] bg-muted/40 border-border truncate max-w-[140px] inline-block">
          {category}
        </Badge>
      );
    },
  },
  {
    id: "start_date",
    header: t("events.form.start_label").replace("*", "") || "Fecha Inicio",
    accessorFn: (row) => row.attributes.start_date,
    cell: ({ row }) => (
      <div className="flex flex-col text-xs min-w-[130px]">
        <span className="font-medium text-foreground">{formatDateTime(row.original.attributes.start_date)}</span>
      </div>
    ),
  },
  {
    id: "location",
    header: t("events.table.columns.location") || "Ubicación",
    accessorFn: (row) => row.attributes.location,
    cell: ({ row }) => <EventLocationCell attr={row.original.attributes} t={t} />,
  },
  {
    id: "registration_capacity",
    header: t("events.table.columns.registration_capacity") || "Inscritos / Aforo",
    cell: ({ row }) => <EventCapacityCell id={row.original.id} attr={row.original.attributes} t={t} />,
  },
  {
    id: "price",
    header: t("events.table.columns.price") || "Precio / Cobro",
    cell: ({ row }) => <EventPriceCell attr={row.original.attributes} t={t} />,
  },
  {
    id: "manage_registrations",
    header: t("events.table.columns.registrations") || "Inscripciones",
    cell: ({ row }) => (
      <Button asChild variant="ghost" size="xs" className="h-8 text-primary hover:bg-primary/10 font-medium">
        <Link href={`/events/${row.original.id}/registrations`}>
          <Users className="size-3.5 mr-1" />
          {t("events.table.view_list") || "Ver Lista"}
        </Link>
      </Button>
    ),
  },
];
