"use client"

import Link from "next/link"
import { CheckCircle2, Eye, MoreHorizontal, Trash2, XCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { TFunction } from "@/context/i18n-context"
import { AbsenceResource } from "../../types"

interface Props {
  absence: AbsenceResource
  t: TFunction
  canApprove: boolean
  canEdit: boolean
  canDelete: boolean
  onApprove?: (a: AbsenceResource) => void
  onReject?: (a: AbsenceResource) => void
  onDelete?: (a: AbsenceResource) => void
}

export function AbsenceRowActions({ absence, t, canApprove, canEdit, canDelete, onApprove, onReject, onDelete }: Props) {
  const isRequested = absence.attributes.status === "requested"

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="size-8 p-0">
          <span className="sr-only">{t("common.actions")}</span>
          <MoreHorizontal className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuLabel className="text-xs">{t("common.actions")}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {isRequested && canApprove && (
          <>
            <DropdownMenuItem onClick={() => onApprove?.(absence)} className="text-emerald-600 focus:text-emerald-700 font-medium cursor-pointer">
              <CheckCircle2 className="mr-2 size-4 text-emerald-600" />
              {t("absences.actions.approve")}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onReject?.(absence)} className="text-destructive focus:text-destructive font-medium cursor-pointer">
              <XCircle className="mr-2 size-4 text-destructive" />
              {t("absences.actions.reject")}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
          </>
        )}
        {canEdit && (
          <DropdownMenuItem asChild>
            <Link href={`/absences/${absence.id}/edit`} className="cursor-pointer">
              <Eye className="mr-2 size-4" />
              {t("common.edit")}
            </Link>
          </DropdownMenuItem>
        )}
        {canDelete && (
          <DropdownMenuItem onClick={() => onDelete?.(absence)} className="text-destructive focus:text-destructive cursor-pointer">
            <Trash2 className="mr-2 size-4" />
            {t("common.delete")}
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

