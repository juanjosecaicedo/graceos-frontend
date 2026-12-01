"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Settings, Shield, Plus } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import type { RoleResource } from "../types";
import { RoleItemCard } from "./role-item-card";

interface Props {
  roles: RoleResource[];
  expandedRoles: Set<string>;
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
  onOpenCreate: () => void;
  onToggleExpanded: (id: string) => void;
  onDuplicate: (role: RoleResource) => void;
  onEdit: (role: RoleResource) => void;
  onDelete: (id: string) => void;
}

export function RolesListCard({
  roles,
  expandedRoles,
  canCreate,
  canEdit,
  canDelete,
  onOpenCreate,
  onToggleExpanded,
  onDuplicate,
  onEdit,
  onDelete,
}: Props) {
  const { t } = useTranslation();

  return (
    <Card className="border-border/80 shadow-2xs">
      <CardHeader className="flex flex-row items-center justify-between border-b border-border/40 pb-4">
        <div className="flex flex-col gap-0.5">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Settings className="size-4 text-primary" />
            <span>{t("roles.roles_list.title")}</span>
          </CardTitle>
          <CardDescription className="text-xs text-muted-foreground">
            {t("roles.roles_list.description")}
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="pt-6">
        {roles.length === 0 ? (
          <div className="text-center py-10 flex flex-col items-center gap-3">
            <div className="size-12 rounded-full bg-muted/60 flex items-center justify-center text-muted-foreground">
              <Shield className="size-6" />
            </div>
            <div className="flex flex-col gap-1 max-w-sm">
              <h3 className="text-base font-semibold">{t("roles.roles_list.empty_title")}</h3>
              <p className="text-xs text-muted-foreground">{t("roles.roles_list.empty_desc")}</p>
            </div>
            {canCreate && (
              <Button onClick={onOpenCreate} size="sm" className="mt-2">
                <Plus data-icon="inline-start" />
                {t("roles.create_first")}
              </Button>
            )}
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {roles.map((role) => (
              <RoleItemCard
                key={role.id}
                role={role}
                isExpanded={expandedRoles.has(role.id)}
                canCreate={canCreate}
                canEdit={canEdit}
                canDelete={canDelete}
                onToggleExpanded={onToggleExpanded}
                onDuplicate={onDuplicate}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

