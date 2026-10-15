'use client'

import { useState } from "react";
import { DataTable } from "@/components/data-table";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { useInvoiceRulesQueries, useInvoiceRulesMutations } from "../hooks/useInvoiceRulesHooks";
import { InvoiceRule } from "../api-client/invoiceRules";
import { ColumnDef } from "@tanstack/react-table";
import { Plus } from "lucide-react";
import Link from "next/link";
import { useTranslation } from "@/context/i18n-context";

export default function InvoiceRulesContent() {
  const { t } = useTranslation();
  const [churchId, setChurchId] = useState<number | undefined>();

  const { rules } = useInvoiceRulesQueries(churchId);
  const { toggleRule, deleteRule } = useInvoiceRulesMutations();

  const columns: ColumnDef<InvoiceRule>[] = [
    {
      accessorKey: 'name',
      header: t('invoices.rules.col_name'),
      cell: ({ row }) => {
        return (
          <div>
            <div className="font-medium">{row.original.name}</div>
            {row.original.description && (
              <div className="text-xs text-muted-foreground">
                {row.original.description}
              </div>
            )}
          </div>
        );
      }
    },
    {
      accessorKey: 'priority',
      header: t('invoices.rules.col_priority'),
      cell: ({ row }) => {
        return (
          <Badge variant="outline">
            {row.original.priority}
          </Badge>
        );
      }
    },
    {
      accessorKey: 'conditions',
      header: t('invoices.rules.col_conditions'),
      cell: ({ row }) => {
        const conditions = row.original.conditions;
        return (
          <span className="text-sm text-muted-foreground">
            {t('invoices.rules.conditions_count', { count: Array.isArray(conditions) ? conditions.length : 0 })}
          </span>
        );
      }
    },
    {
      accessorKey: 'ruleActions',
      header: t('invoices.rules.col_actions'),
      cell: ({ row }) => {
        const actions = row.original.actions;
        return (
          <span className="text-sm text-muted-foreground">
            {t('invoices.rules.actions_count', { count: Array.isArray(actions) ? actions.length : 0 })}
          </span>
        );
      }
    },
    {
      accessorKey: 'active',
      header: t('invoices.rules.col_active'),
      cell: ({ row }) => {
        return (
          <Switch
            checked={row.original.active}
            onCheckedChange={() => toggleRule.mutate(row.original.id)}
            disabled={toggleRule.isPending}
          />
        );
      }
    },
    {
      accessorKey: 'metadata',
      header: t('invoices.rules.col_metadata'),
      cell: ({ row }) => {
        return (
          <div className="text-xs text-gray-500">
            <div>{t('invoices.rules.created')} {new Date(row.original.createdAt).toLocaleDateString('es-ES')}</div>
          </div>
        );
      }
    }
  ];

  const handleDelete = async (id: string | number) => {
    await deleteRule.mutateAsync(Number(id));
  };

  const handleEdit = (rule: InvoiceRule) => {
    // Redirect to edit page with rule data
    window.location.href = `/finances/invoices/rules/${rule.id}/edit`;
  };

  return (
    <>
      <DataTable
        columns={columns}
        data={rules.data?.data || []}
        searchKey="name"
        searchPlaceholder={t('invoices.rules.search_placeholder')}
        filters={[]}
        loading={rules.isLoading || toggleRule.isPending || deleteRule.isPending}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onRefresh={() => rules.refetch()}
        onChangeChurch={(id) => setChurchId(id)}
        toolbar={
          <PermissionGuard permissions={["create_invoices"]}>
            <Button asChild>
              <Link href="/finances/invoices/rules/new">
                <Plus className="mr-2 h-4 w-4" />
                {t('invoices.rules.new_rule')}
              </Link>
            </Button>
          </PermissionGuard>
        }
        enableSelection={false}
        enableSorting={true}
        emptyMessage={t('invoices.rules.empty_message')}
        showConfirmOnDelete={true}
        timestamps
      />
    </>
  );
}
