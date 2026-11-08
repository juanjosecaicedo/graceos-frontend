import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { InvoiceRule } from "../api-client/invoiceRules";
import { TFunction } from "@/context/i18n-context";

interface RuleColumnsOptions {
  t: TFunction;
  onToggle: (id: number) => void;
  isToggling?: boolean;
}

export function getInvoiceRuleColumns({
  t,
  onToggle,
  isToggling,
}: RuleColumnsOptions): ColumnDef<InvoiceRule>[] {
  return [
    {
      accessorKey: "name",
      header: t("invoices.rules.col_name"),
      cell: ({ row }) => (
        <div>
          <div className="font-medium">{row.original.name}</div>
          {row.original.description && (
            <div className="text-xs text-muted-foreground">
              {row.original.description}
            </div>
          )}
        </div>
      ),
    },
    {
      accessorKey: "priority",
      header: t("invoices.rules.col_priority"),
      cell: ({ row }) => (
        <Badge variant="outline">{row.original.priority}</Badge>
      ),
    },
    {
      accessorKey: "conditions",
      header: t("invoices.rules.col_conditions"),
      cell: ({ row }) => {
        const conds = row.original.conditions;
        const count = Array.isArray(conds) ? conds.length : 0;
        return (
          <span className="text-sm text-muted-foreground">
            {t("invoices.rules.conditions_count", { count })}
          </span>
        );
      },
    },
    {
      accessorKey: "ruleActions",
      header: t("invoices.rules.col_actions"),
      cell: ({ row }) => {
        const acts = row.original.actions;
        const count = Array.isArray(acts) ? acts.length : 0;
        return (
          <span className="text-sm text-muted-foreground">
            {t("invoices.rules.actions_count", { count })}
          </span>
        );
      },
    },
    {
      accessorKey: "active",
      header: t("invoices.rules.col_active"),
      cell: ({ row }) => (
        <Switch
          checked={row.original.active}
          onCheckedChange={() => onToggle(row.original.id)}
          disabled={isToggling}
        />
      ),
    },
    {
      accessorKey: "metadata",
      header: t("invoices.rules.col_metadata"),
      cell: ({ row }) => (
        <div className="text-xs text-gray-500">
          <div>
            {t("invoices.rules.created")}{" "}
            {row.original.createdAt ? new Date(row.original.createdAt).toLocaleDateString() : ""}
          </div>
        </div>
      ),
    },
  ];
}
