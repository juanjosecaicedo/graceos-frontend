"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { DataTable } from "@/components/data-table";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { Button } from "@/components/ui/button";
import { useTableUrlState } from "@/hooks/use-table-url-state";
import { useInvoiceRulesQueries, useInvoiceRulesMutations } from "../hooks/useInvoiceRulesHooks";
import { InvoiceRule } from "../api-client/invoiceRules";
import { Plus } from "lucide-react";
import Link from "next/link";
import { useTranslation } from "@/context/i18n-context";
import { getInvoiceRuleColumns } from "./invoice-rule-columns";

const INVOICE_RULES_TABLE_SCHEMA = { church_id: { type: "number" } } as const;

interface RuleJsonApiItem {
  id: string | number;
  attributes?: {
    name: string;
    description?: string;
    priority: number;
    is_active: boolean;
    conditions: InvoiceRule["conditions"];
    actions: InvoiceRule["actions"];
    created_at: string;
    updated_at: string;
  };
  name?: string;
}

export default function InvoiceRulesContent() {
  const { t } = useTranslation();
  const router = useRouter();
  const urlState = useTableUrlState({ schema: INVOICE_RULES_TABLE_SCHEMA });
  const { rules } = useInvoiceRulesQueries(urlState.filters.church_id);
  const { toggleRule, deleteRule } = useInvoiceRulesMutations();

  const formattedData: InvoiceRule[] = useMemo(() => {
    const raw = rules.data?.data;
    if (!Array.isArray(raw)) return [];
    return raw.map((item: RuleJsonApiItem) =>
      item.attributes
        ? ({
            id: Number(item.id),
            name: item.attributes.name,
            description: item.attributes.description,
            priority: item.attributes.priority,
            active: item.attributes.is_active,
            conditions: item.attributes.conditions,
            actions: item.attributes.actions,
            createdAt: new Date(item.attributes.created_at),
            updatedAt: new Date(item.attributes.updated_at),
          } as InvoiceRule)
        : (item as unknown as InvoiceRule)
    );
  }, [rules.data]);

  const columns = useMemo(
    () => getInvoiceRuleColumns({ t, onToggle: (id) => toggleRule.mutate(id), isToggling: toggleRule.isPending }),
    [t, toggleRule]
  );

  return (
    <DataTable
      columns={columns}
      data={formattedData}
      searchKey="name"
      searchPlaceholder={t("invoices.rules.search_placeholder")}
      searchValue={urlState.search}
      onSearchChange={urlState.setSearch}
      filters={[]}
      onResetFilters={urlState.resetFilters}
      loading={rules.isLoading || toggleRule.isPending || deleteRule.isPending}
      onEdit={(rule) => router.push(`/finances/invoices/rules/${rule.id}/edit`)}
      onDelete={(id) => deleteRule.mutateAsync(Number(id))}
      onRefresh={() => rules.refetch()}
      churchValue={urlState.filters.church_id ?? null}
      onChangeChurch={(id) => urlState.setFilter("church_id", id ?? undefined)}
      toolbar={
        <PermissionGuard permissions={["create_invoices"]}>
          <Button asChild>
            <Link href="/finances/invoices/rules/new">
              <Plus className="mr-2 h-4 w-4" />
              {t("invoices.rules.new_rule")}
            </Link>
          </Button>
        </PermissionGuard>
      }
      enableSelection={false}
      enableSorting={true}
      emptyMessage={t("invoices.rules.empty_message")}
      showConfirmOnDelete={true}
      timestamps
    />
  );
}
