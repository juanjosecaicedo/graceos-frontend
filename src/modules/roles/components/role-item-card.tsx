"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Shield } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import type { RoleResource } from "../types";
import { RoleItemActions } from "./role-item-actions";

interface Props {
  role: RoleResource;
  isExpanded: boolean;
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
  onToggleExpanded: (id: string) => void;
  onDuplicate: (role: RoleResource) => void;
  onEdit: (role: RoleResource) => void;
  onDelete: (id: string) => void;
}

export function RoleItemCard(props: Props) {
  const { role, isExpanded, onToggleExpanded } = props;
  const { t } = useTranslation();
  const permissions = role.attributes.permissions ?? [];
  const displayPerms = isExpanded ? permissions : permissions.slice(0, 3);

  return (
    <Card className="border-border/80 shadow-2xs hover:border-primary/40 transition-all duration-200">
      <CardHeader className="pb-3 border-b border-border/30">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="size-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Shield className="size-4" />
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <CardTitle className="text-base font-bold truncate cursor-help">{role.attributes.name}</CardTitle>
                  </TooltipTrigger>
                  <TooltipContent side="top">
                    <p className="font-medium text-xs">{role.attributes.name}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
              <Badge variant="outline" className="text-[10px] font-mono py-0 px-1.5 bg-muted/50 border-border">
                {role.attributes.guard_name}
              </Badge>
            </div>
          </div>
          <RoleItemActions
            role={role}
            canCreate={props.canCreate}
            canEdit={props.canEdit}
            canDelete={props.canDelete}
            onDuplicate={props.onDuplicate}
            onEdit={props.onEdit}
            onDelete={props.onDelete}
          />
        </div>
      </CardHeader>
      <CardContent className="pt-3">
        <div className="flex flex-col gap-2">
          <span className="text-xs font-medium text-muted-foreground">
            {t("roles.roles_list.permissions_label")} ({permissions.length})
          </span>
          <div className="flex flex-wrap gap-1.5">
            {displayPerms.map((perm) => (
              <Badge key={perm.id} variant="secondary" className="text-[11px] font-normal py-0.5 px-2 bg-muted/70 text-foreground border-border/40">
                {perm.attributes.name}
              </Badge>
            ))}
            {permissions.length === 0 && (
              <span className="text-xs text-muted-foreground italic">{t("roles.roles_list.no_permissions")}</span>
            )}
            {permissions.length > 3 && (
              <Badge
                variant="outline"
                className="text-[11px] font-medium cursor-pointer hover:bg-accent hover:text-accent-foreground transition-all select-none"
                onClick={() => onToggleExpanded(role.id)}
              >
                {isExpanded ? t("roles.roles_list.show_less") : t("roles.roles_list.show_more").replace("{count}", String(permissions.length - 3))}
              </Badge>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
