import type { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { ImageOff, MapPin, Users } from "lucide-react";
import { EventResource } from "@/modules/events/types";
import { formatDateTime } from "@/lib/utils";

export const getEventColumns = (t: (key: string) => string): ColumnDef<EventResource>[] => [
  {
    id: 'image',
    header: t("events.table.columns.image") || 'Imagen',
    cell: () => (
      <div className="flex flex-col items-center gap-2">
        <ImageOff size={20} className="text-muted-foreground" />
        <span className="text-muted-foreground text-sm">Sin imagen</span>
      </div>
    )
  },
  {
    id: 'title',
    header: t("events.table.columns.title"),
    accessorFn: (row) => row.attributes.title,
    cell: ({ row }) => (
      <div className="flex items-center space-x-2">
        <div className="font-medium">{row.original.attributes.title}</div>
      </div>
    )
  },
  {
    id: 'description',
    header: t("events.form.desc_label"),
    accessorFn: (row) => row.attributes.description,
    cell: ({ row }) => (
      <span className="flex items-center space-x-2">
        {row.original.attributes.description}
      </span>
    )
  },
  {
    id: 'start_date',
    header: t("events.form.start_label").replace('*', ''),
    accessorFn: (row) => row.attributes.start_date,
    cell: ({ row }) => (
      <span>{formatDateTime(row.original.attributes.start_date)}</span>
    )
  },
  {
    id: 'end_date',
    header: t("events.form.end_label").replace('*', ''),
    accessorFn: (row) => row.attributes.end_date,
    cell: ({ row }) => (
      <span>{formatDateTime(row.original.attributes.end_date)}</span>
    )
  },
  {
    id: 'location',
    header: t("events.table.columns.location"),
    accessorFn: (row) => row.attributes.location,
    cell: ({ row }) => (
      <div className="flex gap-1 items-center">
        <MapPin size={15} />
        {row.original.attributes.location}
      </div>
    )
  },
  {
    id: 'category',
    header: t("events.table.columns.category"),
    accessorFn: (row) => row.attributes.category,
    cell: ({ row }) => {
      const category = row.original.attributes.category
      return (
        <div>
          <Badge
            variant={
              category === "culto"
                ? "default"
                : category === "conferencia"
                  ? "secondary"
                  : category === "retiro"
                    ? "destructive"
                    : "outline"
            }
          >
            {category}
          </Badge>
        </div>
      )
    }
  },
  {
    id: 'expected_attendees',
    header: t("events.form.attendees_label"),
    accessorFn: (row) => row.attributes.expected_attendees,
    cell: ({ row }) => (
      <div className="flex items-center">
        <Users className="mr-1 h-3 w-3" />
        {row.original.attributes.expected_attendees ?? '-'}
      </div>
    )
  }
];
