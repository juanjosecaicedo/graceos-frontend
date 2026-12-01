"use client";

import { Users as UsersIcon, UserCheck, ShieldCheck, KeyRound } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import type { UsersCollection } from "@/modules/users/types";
import { UserStatCard } from "./user-stat-card";

interface Props {
  usersData?: UsersCollection;
  isLoading?: boolean;
}

export function UserStatsCards({ usersData, isLoading }: Props) {
  const { t } = useTranslation();

  if (isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="border-border/80 shadow-2xs">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <Skeleton className="h-4 w-28 rounded-md" />
              <Skeleton className="size-9 rounded-xl" />
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              <Skeleton className="h-8 w-20 rounded-md" />
              <Skeleton className="h-1.5 w-full rounded-full" />
              <Skeleton className="h-3 w-32 rounded-md" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const meta = usersData?.meta;
  const total = meta?.total || 0;
  const activeUsers = meta?.active_users || 0;
  const systemRoles = meta?.roles || 0;
  const rolesAssign = meta?.roles_assign || 0;
  const activePct = total > 0 ? Math.round((activeUsers / total) * 100) : 0;

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <UserStatCard
        title={t("users.stats.total_users")}
        icon={<UsersIcon className="size-4" />}
        value={total}
        badgeText="100%"
        progressValue={100}
        description={t("users.stats.total_users_desc")}
      />
      <UserStatCard
        title={t("users.stats.active_users")}
        icon={<UserCheck className="size-4" />}
        value={activeUsers}
        badgeText={`${activePct}%`}
        progressValue={activePct}
        description={t("users.stats.active_users_desc").replace("{percentage}", String(activePct))}
        indicatorClassName="bg-emerald-500"
      />
      <UserStatCard
        title={t("users.stats.system_roles")}
        icon={<ShieldCheck className="size-4" />}
        value={systemRoles}
        badgeText={t("users.stats.system_roles")}
        progressValue={100}
        description={t("users.stats.system_roles_desc")}
        indicatorClassName="bg-purple-500"
      />
      <UserStatCard
        title={t("users.stats.roles_assign")}
        icon={<KeyRound className="size-4" />}
        value={rolesAssign}
        badgeText={t("users.stats.roles_assign")}
        progressValue={100}
        description={t("users.stats.roles_assign_desc")}
        indicatorClassName="bg-blue-500"
      />
    </div>
  );
}

