"use client";

import { Check, X } from "lucide-react";
import { cn } from "cn";
import type { PermissionMatrixRole } from "@/types/permissions";

interface MatrixRowProps {
  perm: { key: string; label: string };
  roles: PermissionMatrixRole[];
  isPending: boolean;
  onToggle: (roleId: number, permKey: string) => void;
  grantedTitle: string;
  revokedTitle: string;
}

export function PermissionsMatrixRow({
  perm,
  roles,
  isPending,
  onToggle,
  grantedTitle,
  revokedTitle,
}: MatrixRowProps) {
  return (
    <tr className="hover:bg-muted/40 transition-colors">
      <td className="p-3.5 align-middle font-medium sticky left-0 bg-background border-r border-border z-10">
        <div className="flex flex-col gap-0.5">
          <span className="text-xs font-semibold text-foreground">
            {perm.label}
          </span>
          <span className="text-[11px] font-mono text-muted-foreground/80">
            {perm.key}
          </span>
        </div>
      </td>
      {roles.map((role) => {
        const hasIt = role.permissions.includes(perm.key);
        return (
          <td
            key={role.id}
            className="p-2.5 align-middle text-center border-r border-border/40 last:border-r-0"
          >
            <button
              type="button"
              disabled={isPending}
              onClick={() => onToggle(role.id, perm.key)}
              className={cn(
                "inline-flex items-center justify-center size-7 rounded-lg transition-all cursor-pointer select-none border",
                hasIt
                  ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/25 shadow-2xs"
                  : "bg-muted/30 text-muted-foreground/40 border-border/40 hover:bg-muted/80 hover:text-muted-foreground",
                isPending && "opacity-50 pointer-events-none",
              )}
              title={hasIt ? grantedTitle : revokedTitle}
            >
              {hasIt ? (
                <Check className="size-4 shrink-0 stroke-[2.5]" />
              ) : (
                <X className="size-3.5 shrink-0 stroke-[1.5]" />
              )}
            </button>
          </td>
        );
      })}
    </tr>
  );
}
