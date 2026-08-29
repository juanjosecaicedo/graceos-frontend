"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Badge } from "@/components/ui/badge"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { InfoIcon, MailsIcon, MessageCircleIcon } from "lucide-react"
import { CommunicationTemplateResource, EntityType } from "@/modules/communication-templates/types"
import type { TFunction } from "@/context/i18n-context"
import CellChurch from "@/components/cell-chruch"

export const getTemplateColumns = (
  t: TFunction,
  entityTypes: EntityType[]
): ColumnDef<CommunicationTemplateResource>[] => {
  return [
    {
      id: "name",
      header: t("communication_templates.columns.name") || "Nombre",
      cell: ({ row }) => {
        const name = row.original.attributes.name
        return (
          <div className="flex flex-col">
            <span className="font-semibold text-xs text-foreground">{name}</span>
          </div>
        )
      },
    },
    {
      id: "church",
      header: t("communication_templates.columns.church") || "Iglesia",
      cell: ({ row }) => {
        const { church } = row.original.attributes

        if (!church?.data) {
          return (
            <span className="text-xs text-muted-foreground italic">{t("members.columns.no_church")}</span>
          )
        }

        return (
          <CellChurch
            id={row.original.attributes.church_id}
            name={church.data.name}
            address={church.data.address}
            email={church.data.email}
          />
        )
      },
    },
    {
      id: "type",
      header: t("communication_templates.columns.type") || "Tipo",
      cell: ({ row }) => {
        const type = row.original.attributes.type
        const isEmail = type === "email"

        return (
          <Badge
            variant={isEmail ? "outline" : "secondary"}
            className={`font-mono text-xs gap-1 py-0.5 px-2 ${isEmail
              ? "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/25"
              : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25"
              }`}
          >
            {isEmail ? <MailsIcon className="size-3 shrink-0" /> : <MessageCircleIcon className="size-3 shrink-0" />}
            <span>{isEmail ? "Email" : "WhatsApp"}</span>
          </Badge>
        )
      },
    },
    {
      id: "subject",
      header: t("communication_templates.columns.subject") || "Asunto",
      cell: ({ row }) => {
        const subject = row.original.attributes.subject
        return (
          <span className="text-xs font-mono text-muted-foreground truncate max-w-[200px] block">
            {subject || "—"}
          </span>
        )
      },
    },
    {
      id: "content",
      header: t("communication_templates.columns.content") || "Contenido",
      cell: ({ row }) => {
        const { content, name } = row.original.attributes
        return (
          <Tooltip>
            <TooltipTrigger asChild>
              <p className="max-w-[220px] truncate text-xs cursor-pointer font-mono text-muted-foreground hover:text-foreground transition-colors">
                {content}
              </p>
            </TooltipTrigger>
            <TooltipContent className="max-w-80 p-3 text-pretty">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-primary font-bold text-xs">
                  <InfoIcon className="size-3.5" />
                  <span>{name}</span>
                </div>
                <p className="max-h-60 overflow-y-auto text-xs font-mono bg-muted/40 p-2 rounded-lg border border-border/60 whitespace-pre-wrap">
                  {content}
                </p>
              </div>
            </TooltipContent>
          </Tooltip>
        )
      },
    },
    {
      id: "entity_type",
      header: t("communication_templates.columns.entity") || "Entidad",
      cell: ({ row }) => {
        const entity_type = row.original.attributes.entity_type
        const match = entityTypes.find((e) => e.key === entity_type)
        return (
          <Badge variant="outline" className="font-mono text-xs bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/25">
            {match?.label ?? entity_type}
          </Badge>
        )
      },
    },
    {
      id: "locale",
      header: t("communication_templates.columns.locale") || "Idioma",
      cell: ({ row }) => {
        const locale = row.original.attributes.locale
        return (
          <span className="text-xs font-mono uppercase bg-muted px-1.5 py-0.5 rounded border border-border">
            {locale}
          </span>
        )
      },
    },
  ]
}
