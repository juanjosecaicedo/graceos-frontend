import type { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { MapPin, Users } from "lucide-react";
import { Event } from "@/types/events";
import { formatDateTime } from "@/lib/utils";

export const eventColumns: ColumnDef<Event>[] = [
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
    accessorKey: 'status',
    header: 'Estados',
    cell: ({ row }) => {
      const { status } = row.original
      return (
        <div>
          <Badge variant={status === "programado" ? "default" : "secondary"}>{status}</Badge>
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
