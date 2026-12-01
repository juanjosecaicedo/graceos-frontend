"use client";

import { Fragment } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { useTranslation } from "@/context/i18n-context";
import type { PermissionsMatrix } from "@/types/permissions";
import { MatrixSearchHeader } from "./matrix-search-header";
import { MatrixTableHead } from "./matrix-table-head";
import { PermissionsMatrixRow } from "./permissions-matrix-row";

interface MatrixTableProps {
  matrixData?: PermissionsMatrix;
  isLoading: boolean;
  search: string;
  onSearchChange: (val: string) => void;
  filteredGroups: Array<{
    name: string;
    key: string;
    permissions: Array<{ key: string; label: string }>;
  }>;
  onToggle: (roleId: number, permKey: string) => void;
  isPendingToggle: boolean;
}

export function PermissionsMatrixTable({
  matrixData,
  isLoading,
  search,
  onSearchChange,
  filteredGroups,
  onToggle,
  isPendingToggle,
}: MatrixTableProps) {
  const { t } = useTranslation();

  return (
    <Card className="border-border/80 shadow-2xs">
      <MatrixSearchHeader search={search} onSearchChange={onSearchChange} />
      <CardContent className="pt-6">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-12 gap-3">
            <Spinner className="size-6 text-primary" />
            <p className="text-xs text-muted-foreground">{t("roles.matrix.loading")}</p>
          </div>
        ) : !matrixData ? null : (
          <div className="rounded-xl border border-border/80 overflow-hidden shadow-2xs">
            <div className="max-h-[600px] overflow-auto">
              <table className="w-full text-sm border-collapse">
                <MatrixTableHead roles={matrixData.roles} />
                <tbody className="divide-y divide-border/60">
                  {filteredGroups.length === 0 ? (
                    <tr>
                      <td colSpan={matrixData.roles.length + 1} className="p-8 text-center text-xs text-muted-foreground">
                        {t("roles.matrix.no_matches")}
                      </td>
                    </tr>
                  ) : (
                    filteredGroups.map((g) => (
                      <Fragment key={g.key}>
                        <tr className="bg-primary/5 border-y border-border/60">
                          <td colSpan={matrixData.roles.length + 1} className="py-2.5 px-4 font-bold text-xs text-primary sticky left-0 z-20 bg-primary/5 uppercase tracking-wider">
                            {g.name}
                          </td>
                        </tr>
                        {g.permissions.map((p) => (
                          <PermissionsMatrixRow
                            key={p.key}
                            perm={p}
                            roles={matrixData.roles}
                            isPending={isPendingToggle}
                            onToggle={onToggle}
                            grantedTitle={t("roles.matrix.permission_granted")}
                            revokedTitle={t("roles.matrix.permission_revoked")}
                          />
                        ))}
                      </Fragment>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
