import type { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { ImageOff, MapPin, Users } from "lucide-react";
import { Event as EventType } from "@/modules/events/types";
import { formatDateTime } from "@/lib/utils";
import Image from "next/image";

export const getEventColumns = (t: (key: string) => string): ColumnDef<EventType>[] => [
  {
    accessorKey: 'file',
    header: t("events.table.columns.image") || 'Imagen',
    cell: ({ row }) => {
      const file = row.original.file;
      if (!file || !file.url) return (
        <div className="flex flex-col items-center gap-2">
          <ImageOff size={20} className="text-muted-foreground" />
          <span className="text-muted-foreground text-sm">Sin imagen</span>
        </div>
      )

      return (
        <div className="size-10 overflow-hidden rounded-md border bg-muted">
          <Image
            src={file.url}
            alt={file.name}
            width={40}
            height={40}
            className="h-full w-full object-cover"
            unoptimized
          />
        </div>
      )
    }
  },
  {
    accessorKey: 'title',
    header: t("events.table.columns.title"),
    cell: ({ row }) => {
      return (
        <div className="flex items-center space-x-2">
          <div className="font-medium">{row.getValue('title')}</div>
        </div>
      )
    }
  },
  {
    accessorKey: 'description',
    header: t("events.form.desc_label"),
    cell: ({ row }) => {
      return (
        <span className="flex items-center space-x-2">
          {row.getValue('description')}
        </span>
      )
    }
  },
  {
    accessorKey: 'start',
    header: t("events.form.start_label").replace('*',''),
    cell: ({ row }) => {
      return (
        <span>{formatDateTime(row.getValue('start'))}</span>
      )
    }
  },
  {
    accessorKey: 'end',
    header: t("events.form.end_label").replace('*',''),
    cell: ({ row }) => {
      return (
        <span>{formatDateTime(row.getValue('end'))}</span>
      )
    }
  },
  {
    accessorKey: 'location',
    header: t("events.table.columns.location"),
    cell: ({ row }) => {
      return (
        <div className="flex gap-1 items-center">
          <MapPin size={15} />
          {row.getValue('location')}</div>
      )
    }
  },
  {
    accessorKey: 'category',
    header: t("events.table.columns.category"),
    cell: ({ row }) => {
      const event = row.original
      return (
        <div>
          <Badge
            variant={
              event.category === "culto"
                ? "default"
                : event.category === "conferencia"
                  ? "secondary"
                  : event.category === "retiro"
                    ? "destructive"
                    : "outline"
            }
          >
            {event.category}
          </Badge>
        </div>
      )
    }
  },
  {
    accessorKey: 'expectedAttendees',
    header: t("events.form.attendees_label"),
    cell: ({ row }) => {
      return (
        <div className="flex items-center">
          <Users className="mr-1 h-3 w-3" />
          {row.getValue('expectedAttendees')}
        </div>
      )
    }
  }
];
