"use client"

import type { ColumnDef } from "@tanstack/react-table"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { Mail, Phone, Settings, Plus } from "lucide-react"
import type { UserResource } from "@/modules/users/types"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"

interface UserColumnsOptions {
  t: (key: string) => string
  onAssignChurches: (user: UserResource, churchIds: number[]) => void
  onActiveChange: (user: UserResource, checked: boolean) => void
}

export function getUserColumns({ t, onAssignChurches, onActiveChange }: UserColumnsOptions): ColumnDef<UserResource>[] {
  return [
    {
      accessorKey: "attributes.name",
      header: t("users.columns.user"),
      cell: ({ row }) => {
        const { attributes } = row.original
        return (
          <div className="flex items-center space-x-3">
            <Avatar>
              {attributes.avatar ? (
                <AvatarImage
                  src={attributes.avatar}
                  alt={attributes.name}
                />
              ) : (
                <AvatarFallback style={{ backgroundColor: attributes.color }}>
                  {attributes.name?.substring(0, 2).toUpperCase()}
                </AvatarFallback>
              )}
            </Avatar>
            <div>
              <div className="text-nowrap font-medium">
                {attributes.name}
              </div>
            </div>
          </div>
        )
      }
    },
    {
      accessorKey: "attributes.email",
      header: t("users.columns.contact"),
      cell: ({ row }) => {
        const { attributes } = row.original
        return (
          <div className="space-y-1">
            <div className="flex items-center text-sm">
              <Mail className="mr-1 h-3 w-3" />
              {attributes.email}
            </div>
            <div className="flex items-center text-sm text-muted-foreground">
              <Phone className="mr-1 h-3 w-3" />
              {attributes.phone}
            </div>
          </div>
        )
      }
    },
    {
      accessorKey: "attributes.roles",
      header: t("users.columns.roles"),
      cell: ({ row }) => {
        const roles = row.original.attributes.roles ?? []
        return (
          <div className="flex items-center space-x-2">
            {roles.map((role, key) => (
              <Badge key={key} variant="secondary" className="flex items-center space-x-1">
                <Settings className="h-3 w-3" />
                <span className="text-nowrap">{role.name}</span>
              </Badge>
            ))}
          </div>
        )
      }
    },
    {
      accessorKey: "church",
      header: t("users.columns.assigned_churches"),
      cell: ({ row }) => {
        const { is_system } = row.original.attributes
        if (is_system) {
          return (
            <Badge variant="default" className="text-nowrap">
              {t("users.columns.all_churches")}
            </Badge>
          )
        }
        const churches = row.original.attributes.user_churches ?? []
        const visible = churches.slice(0, 2)
        const remaining = churches.length - 2

        return (
          <div className="flex flex-wrap items-center gap-2">
            {visible.map((userChurch, key) => (
              <Badge key={key} variant="secondary" className="text-nowrap">
                {userChurch?.attributes.church?.data?.attributes?.name}
              </Badge>
            ))}
            {remaining > 0 && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Badge
                    variant="outline"
                    className="cursor-pointer text-nowrap"
                    onClick={() => {
                      const churchIds = churches.map((c) => c.attributes.church_id)
                      onAssignChurches(row.original, churchIds)
                    }}
                  >
                    +{remaining}
                  </Badge>
                </TooltipTrigger>
                <TooltipContent>
                  <div className="space-y-1">
                    {churches.slice(2).map((c, i) => (
                      <p key={i}>{c?.attributes.church?.data?.attributes?.name}</p>
                    ))}
                  </div>
                </TooltipContent>
              </Tooltip>
            )}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="link"
                  size="sm"
                  onClick={() => {
                    const churchIds = churches.map((c) => c.attributes.church_id)
                    onAssignChurches(row.original, churchIds)
                  }}
                >
                  <Plus />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>{t("users.columns.assign_churches")}</p>
              </TooltipContent>
            </Tooltip>
          </div>
        )
      }
    },
    {
      accessorKey: "attributes.is_system",
      header: t("users.columns.global"),
      cell: ({ row }) => {
        const { is_system } = row.original.attributes
        return (
          <Badge variant={is_system ? "default" : "secondary"}>
            {is_system ? t("users.columns.yes") : t("users.columns.no")}
          </Badge>
        )
      }
    },
    {
      accessorKey: "attributes.is_active",
      header: t("users.columns.active"),
      cell: ({ row }) => {
        const { is_active } = row.original.attributes
        const switchId = `is_active_${row.original.id}`
        return (
          <div className="flex items-center space-x-2">
            <Switch
              key={`${row.original.id}-${String(is_active)}`}
              id={switchId}
              defaultChecked={is_active}
              onCheckedChange={(checked) => {
                onActiveChange(row.original, checked)
              }}
            />
            <Label htmlFor={switchId}>{t("users.columns.active")}</Label>
          </div>
        )
      }
    }

  ]
}
