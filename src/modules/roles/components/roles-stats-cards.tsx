"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, Users, Key } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";

interface Props {
  meta?: {
    total?: number;
    assign_to_user?: number;
    permissions?: number;
  };
}

export function RolesStatsCards({ meta }: Props) {
  const { t } = useTranslation();

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Card className="border-border/80 shadow-2xs">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {t("roles.stats.total_roles")}
          </CardTitle>
          <div className="size-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Shield className="size-4" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-foreground">{meta?.total ?? 0}</div>
          <p className="text-xs text-muted-foreground mt-1">{t("roles.stats.total_roles_desc")}</p>
        </CardContent>
      </Card>

      <Card className="border-border/80 shadow-2xs">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {t("roles.stats.assigned_users")}
          </CardTitle>
          <div className="size-8 rounded-lg bg-blue-500/10 text-blue-600 flex items-center justify-center shrink-0">
            <Users className="size-4" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-foreground">{meta?.assign_to_user ?? 0}</div>
          <p className="text-xs text-muted-foreground mt-1">{t("roles.stats.assigned_users_desc")}</p>
        </CardContent>
      </Card>

      <Card className="border-border/80 shadow-2xs">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {t("roles.stats.available_permissions")}
          </CardTitle>
          <div className="size-8 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
            <Key className="size-4" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-foreground">{meta?.permissions ?? 0}</div>
          <p className="text-xs text-muted-foreground mt-1">{t("roles.stats.available_permissions_desc")}</p>
        </CardContent>
      </Card>
    </div>
  );
}

