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
import { Plus, Settings2 } from "lucide-react";
import Link from "next/link";

export default function InvoiceRulesContent() {
  const [churchId, setChurchId] = useState<number | undefined>();

  const { rules } = useInvoiceRulesQueries(churchId);
  const { toggleRule, deleteRule } = useInvoiceRulesMutations();

  const columns: ColumnDef<InvoiceRule>[] = [
    {
      accessorKey: 'name',
      header: 'Nombre',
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
      header: 'Prioridad',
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
      header: 'Condiciones',
      cell: ({ row }) => {
        const conditions = row.original.conditions;
        return (
          <span className="text-sm text-muted-foreground">
            {Array.isArray(conditions) ? conditions.length : 0} condición(es)
          </span>
        );
      }
    },
    {
      accessorKey: 'ruleActions',
      header: 'Acciones de Regla',
      cell: ({ row }) => {
        const actions = row.original.actions;
        return (
          <span className="text-sm text-muted-foreground">
            {Array.isArray(actions) ? actions.length : 0} acción(es)
          </span>
        );
      }
    },
    {
      accessorKey: 'active',
      header: 'Activa',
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
      header: 'Metadatos',
      cell: ({ row }) => {
        return (
          <div className="text-xs text-gray-500">
            <div>Creado: {new Date(row.original.createdAt).toLocaleDateString('es-ES')}</div>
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
        searchPlaceholder="Buscar reglas..."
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
                Nueva Regla
              </Link>
            </Button>
          </PermissionGuard>
        }
        enableSelection={false}
        enableSorting={true}
        emptyMessage="No se encontraron reglas de facturación."
        showConfirmOnDelete={true}
      />
    </>
  );
}
