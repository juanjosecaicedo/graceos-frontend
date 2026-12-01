"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { CommunicationTemplateResource, EntityType } from "@/modules/communication-templates/types";
import type { TFunction } from "@/context/i18n-context";
import CellChurch from "@/components/cell-chruch";
import { TemplateTypeBadge } from "./template-type-badge";
import { TemplateContentCell } from "./template-content-cell";

export const getTemplateColumns = (
  t: TFunction,
  entityTypes: EntityType[]
): ColumnDef<CommunicationTemplateResource>[] => [
  {
    id: "name",
    header: t("communication_templates.columns.name"),
    cell: ({ row }) => (
      <span className="font-semibold text-xs text-foreground">
        {row.original.attributes.name}
      </span>
    ),
  },
  {
    id: "church",
    header: t("communication_templates.columns.church"),
    cell: ({ row }) => {
      const { church, church_id } = row.original.attributes;
      if (!church?.data) {
        return <span className="text-xs text-muted-foreground italic">{t("members.columns.no_church")}</span>;
      }
      return (
        <CellChurch
          id={church_id}
          name={church.data.name}
          address={church.data.address}
          email={church.data.email}
        />
      );
    },
  },
  {
    id: "type",
    header: t("communication_templates.columns.type"),
    cell: ({ row }) => <TemplateTypeBadge type={row.original.attributes.type} />,
  },
  {
    id: "subject",
    header: t("communication_templates.columns.subject"),
    cell: ({ row }) => (
      <span className="text-xs font-mono text-muted-foreground truncate max-w-[200px] block">
        {row.original.attributes.subject || "—"}
      </span>
    ),
  },
  {
    id: "content",
    header: t("communication_templates.columns.content"),
    cell: ({ row }) => (
      <TemplateContentCell
        name={row.original.attributes.name}
        content={row.original.attributes.content}
      />
    ),
  },
  {
    id: "entity_type",
    header: t("communication_templates.columns.entity"),
    cell: ({ row }) => {
      const entity_type = row.original.attributes.entity_type;
      const match = entityTypes.find((e) => e.key === entity_type);
      return (
        <Badge variant="outline" className="font-mono text-xs bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/25">
          {match?.label ?? entity_type}
        </Badge>
      );
    },
  },
  {
    id: "locale",
    header: t("communication_templates.columns.locale"),
    cell: ({ row }) => (
      <span className="text-xs font-mono uppercase bg-muted px-1.5 py-0.5 rounded border border-border">
        {row.original.attributes.locale}
      </span>
    ),
  },
];
