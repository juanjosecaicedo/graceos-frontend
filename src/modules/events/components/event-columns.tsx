import type { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { ImageOff, MapPin, Users } from "lucide-react";
import { Event as EventType } from "@/modules/events/types";
import { formatDateTime } from "@/lib/utils";

import Image from "next/image";

export const eventColumns: ColumnDef<EventType>[] = [
  {
    accessorKey: 'file',
    header: 'Imagen',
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
    header: 'Titulo',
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
    header: 'Description',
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
    header: 'Inicio',
    cell: ({ row }) => {
      return (
        <span>{formatDateTime(row.getValue('start'))}</span>
      )
    }
  },
  {
    accessorKey: 'end',
    header: 'Final',
    cell: ({ row }) => {
      return (
        <span>{formatDateTime(row.getValue('end'))}</span>
      )
    }
  },
  {
    accessorKey: 'location',
    header: 'Ubicación',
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
    header: "Categoria",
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
    header: 'Asistentes esperados',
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
