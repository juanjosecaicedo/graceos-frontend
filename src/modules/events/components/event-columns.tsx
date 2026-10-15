import type { ColumnDef } from "@tanstack/react-table"
import Image from "next/image"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { ImageOff, MapPin, Users, Video, Globe, DollarSign, Ticket } from "lucide-react"
import { EventResource } from "@/modules/events/types"
import { formatDateTime } from "@/lib/utils"

export const getEventColumns = (t: (key: string) => string): ColumnDef<EventResource>[] => [
  {
    id: "image",
    header: t("events.table.columns.image") || "Imagen",
    cell: ({ row }) => {
      const url = row.original.attributes.file?.data?.attributes?.url

      if (!url) {
        return (
          <div className="size-11 rounded-lg bg-muted/50 text-muted-foreground/60 border border-border flex items-center justify-center shrink-0">
            <ImageOff className="size-4" />
          </div>
        )
      }

      return (
        <div className="relative size-11 overflow-hidden rounded-lg border border-border shrink-0 shadow-2xs">
          <Image
            src={url}
            alt={row.original.attributes.title}
            fill
            className="object-cover"
            unoptimized
            onError={(e) => {
              (e.target as HTMLImageElement).src = "/placeholder.svg"
            }}
          />
        </div>
      )
    }
  },
  {
    id: "title",
    header: t("events.table.columns.title") || "Título",
    accessorFn: (row) => row.attributes.title,
    cell: ({ row }) => {
      const attr = row.original.attributes
      return (
        <div className="flex flex-col gap-1 max-w-[240px] w-full min-w-0">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="font-semibold text-xs text-foreground leading-snug line-clamp-2 cursor-help break-words">
                  {attr.title}
                </span>
              </TooltipTrigger>
              <TooltipContent side="top" className="max-w-xs font-semibold text-xs">
                {attr.title}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <div className="flex flex-wrap items-center gap-1">
            {attr.is_public ? (
              <Badge variant="outline" className="text-[10px] py-0 px-1.5 border-emerald-500/40 text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 font-mono shrink-0">
                {t("events.visibility.public") || "Público"}
              </Badge>
            ) : (
              <Badge variant="outline" className="text-[10px] py-0 px-1.5 text-muted-foreground font-mono shrink-0">
                {t("events.visibility.private") || "Privado"}
              </Badge>
            )}

            {attr.target_audience && attr.target_audience !== "general" && (
              <Badge variant="secondary" className="text-[10px] py-0 px-1.5 capitalize font-mono shrink-0">
                {t(`events.target_audience.${attr.target_audience}`) || attr.target_audience}
              </Badge>
            )}
          </div>
        </div>
      )
    }
  },
  {
    id: "category",
    header: t("events.table.columns.category") || "Categoría",
    accessorFn: (row) => row.attributes.category,
    cell: ({ row }) => {
      const category = row.original.attributes.category
      if (!category) return <span className="text-xs text-muted-foreground">-</span>

      return (
        <Badge
          variant="outline"
          className="capitalize font-mono text-[11px] bg-muted/40 border-border truncate max-w-[140px] inline-block"
        >
          {category}
        </Badge>
      )
    }
  },
  {
    id: "start_date",
    header: t("events.form.start_label").replace("*", "") || "Fecha Inicio",
    accessorFn: (row) => row.attributes.start_date,
    cell: ({ row }) => (
      <div className="flex flex-col text-xs min-w-[130px]">
        <span className="font-medium text-foreground">{formatDateTime(row.original.attributes.start_date)}</span>
      </div>
    )
  },
  {
    id: "location",
    header: t("events.table.columns.location") || "Ubicación",
    accessorFn: (row) => row.attributes.location,
    cell: ({ row }) => {
      const attr = row.original.attributes
      const locationType = attr.location_type || "in_person"

      return (
        <div className="flex flex-col gap-0.5 text-xs min-w-[140px] max-w-[200px]">
          <div className="flex items-center gap-1 font-medium truncate">
            {locationType === "online" ? (
              <Video className="size-3.5 text-blue-500 shrink-0" />
            ) : locationType === "hybrid" ? (
              <Globe className="size-3.5 text-purple-500 shrink-0" />
            ) : (
              <MapPin className="size-3.5 text-emerald-500 shrink-0" />
            )}
            <span className="truncate" title={attr.location || t("events.location_type.online")}>
              {attr.location || t("events.location_type.online")}
            </span>
          </div>

          <span className="text-[10px] font-mono text-muted-foreground">
            {t(`events.location_type.${locationType}`) || locationType}
          </span>
        </div>
      )
    }
  },
  {
    id: "registration_capacity",
    header: t("events.table.columns.registration_capacity") || "Inscritos / Aforo",
    cell: ({ row }) => {
      const attr = row.original.attributes
      if (!attr.requires_registration) {
        return (
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Users className="size-3.5" />
            <span>{t("events.table.no_registration") || "Sin inscripción"}</span>
          </div>
        )
      }

      const count = attr.registered_count ?? 0
      const maxCap = attr.max_capacity

      return (
        <div className="flex flex-col gap-1">
          <Link
            href={`/events/${row.original.id}/registrations`}
            className="flex items-center gap-1.5 font-semibold text-xs text-primary hover:underline w-max"
          >
            <Ticket className="size-3.5" />
            <span>
              {count} {maxCap ? `/ ${maxCap}` : t("events.table.registered") || "inscritos"}
            </span>
          </Link>

          {attr.is_full && (
            <Badge variant="outline" className="text-[10px] font-mono py-0 px-1.5 border-orange-500/40 text-orange-600 bg-orange-500/10 w-max">
              {t("events.table.capacity_full") || "Aforo Lleno"}
            </Badge>
          )}
        </div>
      )
    }
  },
  {
    id: "price",
    header: t("events.table.columns.price") || "Precio / Cobro",
    cell: ({ row }) => {
      const attr = row.original.attributes
      if (!attr.is_paid || !attr.price) {
        return (
          <Badge variant="secondary" className="text-xs font-normal">
            {t("events.table.free") || "Gratis"}
          </Badge>
        )
      }

      return (
        <div className="flex items-center gap-1 font-semibold text-xs text-emerald-600 dark:text-emerald-400">
          <DollarSign className="size-3.5" />
          <span>
            ${Number(attr.price).toLocaleString("es-CO", { minimumFractionDigits: 2 })} {attr.currency || "COP"}
          </span>
        </div>
      )
    }
  },
  {
    id: "manage_registrations",
    header: t("events.table.columns.registrations") || "Inscripciones",
    cell: ({ row }) => {
      return (
        <Button asChild variant="ghost" size="xs" className="h-8 text-primary hover:bg-primary/10 font-medium">
          <Link href={`/events/${row.original.id}/registrations`}>
            <Users className="size-3.5 mr-1" />
            {t("events.table.view_list") || "Ver Lista"}
          </Link>
        </Button>
      )
    }
  }
]
