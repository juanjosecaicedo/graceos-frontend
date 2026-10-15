"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Mail, Phone, Shield, Plus, Globe } from "lucide-react";
import type { UserResource } from "@/modules/users/types";
import { Switch } from "@/components/ui/switch";
import UserAvatar from "@/components/user-avatar";

interface UserColumnsOptions {
  t: (key: string) => string;
  onAssignChurches: (user: UserResource, churchIds: number[]) => void;
  onActiveChange: (user: UserResource, checked: boolean) => void;
}

export function getUserColumns({
  t,
  onAssignChurches,
  onActiveChange,
}: UserColumnsOptions): ColumnDef<UserResource>[] {
  return [
    {
      accessorKey: "attributes.name",
      header: t("users.columns.user"),
      cell: ({ row }) => {
        const { attributes } = row.original;
        return (
          <div className="flex items-center gap-3 py-1">
            <UserAvatar
              name={attributes.name}
              color={attributes.color}
              className="size-9 font-semibold text-xs"
            />
            <div className="flex flex-col gap-0.5">
              <span className="font-semibold text-xs text-foreground truncate max-w-[180px]">
                {attributes.name}
              </span>
              {attributes.is_system && (
                <span className="text-[10px] font-mono text-primary font-medium flex items-center gap-1">
                  <Globe className="size-3" />
                  System User
                </span>
              )}
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "attributes.email",
      header: t("users.columns.contact"),
      cell: ({ row }) => {
        const { attributes } = row.original;
        return (
          <div className="flex flex-col gap-1 text-xs">
            <div className="flex items-center gap-1.5 text-foreground">
              <Mail className="size-3.5 text-muted-foreground shrink-0" />
              <span className="truncate max-w-[200px]">{attributes.email}</span>
            </div>
            {attributes.phone && (
              <div className="flex items-center gap-1.5 text-muted-foreground">
                <Phone className="size-3.5 shrink-0" />
                <span className="font-mono text-[11px]">
                  {attributes.phone}
                </span>
              </div>
            )}
          </div>
        );
      },
    },
    {
      accessorKey: "attributes.roles",
      header: t("users.columns.roles"),
      cell: ({ row }) => {
        const roles = row.original.attributes.roles ?? [];
        return (
          <div className="flex flex-wrap items-center gap-1.5">
            {roles.map((role, key) => (
              <Badge
                key={key}
                variant="outline"
                className="text-[11px] font-mono py-0 px-2 bg-muted/40 border-border flex items-center gap-1"
              >
                <Shield className="size-3 text-primary shrink-0" />
                <span>{role.name}</span>
              </Badge>
            ))}
          </div>
        );
      },
    },
    {
      accessorKey: "church",
      header: t("users.columns.assigned_churches"),
      cell: ({ row }) => {
        const { is_system } = row.original.attributes;
        if (is_system) {
          return (
            <Badge
              variant="secondary"
              className="text-[11px] font-mono bg-primary/10 text-primary border-primary/20"
            >
              {t("users.columns.all_churches")}
            </Badge>
          );
        }
        const churches = row.original.attributes.user_churches ?? [];
        const visible = churches.slice(0, 1);
        const remaining = churches.length - 1;

        return (
          <div className="flex items-center gap-1.5 flex-wrap">
            {visible.map((userChurch, key) => (
              <Badge
                key={key}
                variant="outline"
                className="text-[11px] bg-muted/40 border-border"
              >
                {userChurch?.attributes.church?.data?.attributes?.name}
              </Badge>
            ))}
            {remaining > 0 && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Badge
                      variant="outline"
                      className="cursor-pointer text-[10px] font-mono bg-muted/60 hover:bg-muted"
                      onClick={() => {
                        const churchIds = churches.map(
                          (c) => c.attributes.church_id,
                        );
                        onAssignChurches(row.original, churchIds);
                      }}
                    >
                      +{remaining}
                    </Badge>
                  </TooltipTrigger>
                  <TooltipContent>
                    <div className="flex flex-col gap-0.5 text-xs">
                      {churches.slice(1).map((c, i) => (
                        <p key={i}>
                          {c?.attributes.church?.data?.attributes?.name}
                        </p>
                      ))}
                    </div>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    className="size-6 text-muted-foreground hover:text-primary"
                    onClick={() => {
                      const churchIds = churches.map(
                        (c) => c.attributes.church_id,
                      );
                      onAssignChurches(row.original, churchIds);
                    }}
                  >
                    <Plus className="size-3.5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{t("users.columns.assign_churches")}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        );
      },
    },
    {
      accessorKey: "attributes.is_system",
      header: t("users.columns.global"),
      cell: ({ row }) => {
        const { is_system } = row.original.attributes;
        return (
          <Badge
            variant="outline"
            className={
              is_system
                ? "text-[10px] font-mono bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/25"
                : "text-[10px] font-mono bg-muted/40 text-muted-foreground border-border"
            }
          >
            {is_system ? t("users.columns.yes") : t("users.columns.no")}
          </Badge>
        );
      },
    },
    {
      accessorKey: "attributes.is_active",
      header: t("users.columns.active"),
      cell: ({ row }) => {
        const { is_active } = row.original.attributes;
        return (
          <div className="flex items-center gap-2">
            <Switch
              key={`${row.original.id}-${String(is_active)}`}
              checked={is_active}
              onCheckedChange={(checked) => {
                onActiveChange(row.original, checked);
              }}
            />
            <span className="inline-flex items-center gap-1.5 text-xs font-medium">
              <span
                className={`size-1.5 rounded-full ${is_active ? "bg-emerald-500" : "bg-muted-foreground/40"}`}
              />
              {is_active
                ? t("users.columns.active")
                : t("users.status.inactive")}
            </span>
          </div>
        );
      },
    },
  ];
}
