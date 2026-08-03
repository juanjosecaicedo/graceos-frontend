import type { ColumnDef } from "@tanstack/react-table";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { ImageOff, MapPin, Users } from "lucide-react";
import { EventResource } from "@/modules/events/types";
import { formatDateTime } from "@/lib/utils";

export const getEventColumns = (t: (key: string) => string): ColumnDef<EventResource>[] => [
  {
    id: 'image',
    header: t("events.table.columns.image") || 'Imagen',
    cell: ({ row }) => {
      const url = row.original.attributes.file?.data?.attributes?.url

      if (!url) {
        return (
          <div className="flex flex-col items-center gap-2">
            <ImageOff size={20} className="text-muted-foreground" />
            <span className="text-muted-foreground text-sm">Sin imagen</span>
          </div>
        )
      }

      return (
        <div className="relative h-12 w-12 overflow-hidden rounded-md">
          <Image src={url} alt={row.original.attributes.title} fill className="object-cover" unoptimized />
        </div>
      )
    }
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
      <div
        className="max-w-80 line-clamp-3 text-sm text-wrap [&_h1]:text-sm [&_h1]:font-bold [&_h1]:mb-1 [&_h2]:text-sm [&_h2]:font-semibold [&_h2]:mb-1 [&_h3]:text-sm [&_h3]:font-semibold [&_h3]:mb-1 [&_p]:mb-1 [&_ul]:list-disc [&_ul]:pl-4 [&_ol]:list-decimal [&_ol]:pl-4 [&_strong]:font-semibold [&_em]:italic [&_a]:underline"
        dangerouslySetInnerHTML={{ __html: row.original.attributes.description }}
      />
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
