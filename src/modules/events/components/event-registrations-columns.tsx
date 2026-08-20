'use client'

import { ColumnDef } from "@tanstack/react-table"
import { EventRegistration, EventRegistrationStatus, EventRegistrationPaymentStatus } from "@/modules/events/types"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { CheckCircle2, DollarSign, MoreHorizontal, UserCheck, XCircle } from "lucide-react"
import { cn } from "@/lib/utils"

interface GetColumnsProps {
  t: (key: string) => string
  onCheckIn: (registration: EventRegistration) => void
  onOpenPaymentModal: (registration: EventRegistration) => void
  onCancelRegistration: (registration: EventRegistration) => void
}

export function getRegistrationStatusBadge(status: EventRegistrationStatus | string, t?: (key: string) => string) {
  const tr = (key: string, fallback: string) => (t ? t(key) || fallback : fallback)
  switch (status) {
    case "confirmed":
    case "CONFIRMED":
      return (
        <Badge variant="outline" className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30 font-medium">
          {tr("events.registrations.status_confirmed", "Confirmado")}
        </Badge>
      )
    case "pending":
    case "PENDING":
      return (
        <Badge variant="outline" className="bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30 font-medium">
          {tr("events.registrations.status_pending", "Pendiente")}
        </Badge>
      )
    case "waitlisted":
    case "WAITLISTED":
      return (
        <Badge variant="outline" className="bg-orange-500/15 text-orange-700 dark:text-orange-400 border-orange-500/30 font-medium">
          {tr("events.registrations.status_waitlisted", "Lista de Espera")}
        </Badge>
      )
    case "attended":
    case "ATTENDED":
      return (
        <Badge variant="outline" className="bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 border-indigo-500/30 font-medium">
          {tr("events.registrations.status_attended", "Asistió")}
        </Badge>
      )
    case "cancelled":
    case "CANCELLED":
      return (
        <Badge variant="outline" className="bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/30 font-medium">
          {tr("events.registrations.status_cancelled", "Cancelado")}
        </Badge>
      )
    default:
      return <Badge variant="secondary">{status}</Badge>
  }
}

export function getPaymentStatusBadge(
  paymentStatus: EventRegistrationPaymentStatus | string,
  balanceDue: number = 0,
  t?: (key: string) => string
) {
  const tr = (key: string, fallback: string) => (t ? t(key) || fallback : fallback)
  switch (paymentStatus) {
    case "paid":
      return <Badge className="bg-emerald-600 hover:bg-emerald-700 text-white">{tr("events.registrations.payment_paid", "Pagado")}</Badge>
    case "partial":
      return (
        <Badge variant="outline" className="border-blue-500 text-blue-600 dark:text-blue-400 bg-blue-500/10">
          {tr("events.registrations.payment_partial", "Parcial")} (Saldo: ${balanceDue.toLocaleString()})
        </Badge>
      )
    case "pending":
      return (
        <Badge variant="outline" className="border-amber-500 text-amber-600 dark:text-amber-400 bg-amber-500/10">
          {tr("events.registrations.payment_pending", "Por Pagar")} (${balanceDue.toLocaleString()})
        </Badge>
      )
    case "free":
      return <Badge variant="secondary">{tr("events.registrations.payment_free", "Gratis")}</Badge>
    case "refunded":
      return <Badge variant="outline" className="border-purple-500 text-purple-600 bg-purple-500/10">{tr("events.registrations.payment_refunded", "Reembolsado")}</Badge>
    default:
      return <Badge variant="outline">{paymentStatus}</Badge>
  }
}

export function getEventRegistrationsColumns({
  t,
  onCheckIn,
  onOpenPaymentModal,
  onCancelRegistration,
}: GetColumnsProps): ColumnDef<EventRegistration>[] {
  const tr = (key: string, fallback: string) => t(key) || fallback

  return [
    {
      accessorKey: "registration_code",
      header: tr("events.registrations.columns.code", "Código"),
      cell: ({ row }) => {
        return (
          <div className="font-mono font-bold text-xs bg-muted/60 px-2 py-1 rounded-md border w-max">
            {row.original.registration_code}
          </div>
        )
      },
    },
    {
      accessorKey: "participant",
      header: tr("events.registrations.columns.participant", "Participante"),
      cell: ({ row }) => {
        const reg = row.original
        const isMember = reg.registrant_type === "member"
        const name =
          isMember && reg.member
            ? `${reg.member.first_name} ${reg.member.last_name}`
            : reg.guest_name || tr("events.registrations.registrant_guest", "Invitado")

        return (
          <div className="flex flex-col gap-0.5">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-sm">{name}</span>
              <Badge
                variant="outline"
                className={cn(
                  "text-[10px] px-1.5 py-0 uppercase font-mono",
                  isMember
                    ? "bg-blue-500/10 text-blue-600 border-blue-500/30"
                    : "bg-purple-500/10 text-purple-600 border-purple-500/30"
                )}
              >
                {isMember ? tr("events.registrations.registrant_member", "Miembro") : tr("events.registrations.registrant_guest", "Invitado")}
              </Badge>
            </div>
            {reg.guest_document_id && (
              <span className="text-xs text-muted-foreground">Doc: {reg.guest_document_id}</span>
            )}
          </div>
        )
      },
    },
    {
      accessorKey: "contact",
      header: tr("events.registrations.columns.contact", "Contacto"),
      cell: ({ row }) => {
        const reg = row.original
        const isMember = reg.registrant_type === "member"
        const email = isMember ? reg.member?.email : reg.guest_email
        const phone = isMember ? reg.member?.phone : reg.guest_phone

        return (
          <div className="flex flex-col text-xs text-muted-foreground">
            {email && <span className="truncate max-w-[180px]">{email}</span>}
            {phone && <span>{phone}</span>}
            {!email && !phone && <span>{tr("events.registrations.columns.no_contact", "Sin contacto")}</span>}
          </div>
        )
      },
    },
    {
      accessorKey: "status",
      header: tr("events.registrations.columns.status", "Estado"),
      cell: ({ row }) => getRegistrationStatusBadge(row.original.status, t),
    },
    {
      accessorKey: "payment_status",
      header: tr("events.registrations.columns.payment_status", "Estado de Pago & Saldo"),
      cell: ({ row }) => {
        const reg = row.original
        return getPaymentStatusBadge(reg.payment_status, reg.balance_due, t)
      },
    },
    {
      accessorKey: "registered_at",
      header: tr("events.registrations.columns.registered_at", "Fecha Registro"),
      cell: ({ row }) => {
        const dateStr = row.original.registered_at
        if (!dateStr) return "-"
        return <span className="text-xs text-muted-foreground">{new Date(dateStr).toLocaleDateString()}</span>
      },
    },
    {
      id: "actions",
      header: tr("events.registrations.columns.actions", "Acciones"),
      cell: ({ row }) => {
        const reg = row.original
        const isAttended = (reg.status as string).toLowerCase() === "attended"
        const hasBalance = reg.balance_due > 0

        return (
          <div className="flex items-center gap-1.5 justify-end">
            {!isAttended && (
              <Button
                variant="outline"
                size="xs"
                className="h-8 gap-1 border-indigo-500/30 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-500/10"
                onClick={() => onCheckIn(reg)}
              >
                <UserCheck className="h-3.5 w-3.5 text-indigo-600" />
                <span>{tr("events.registrations.actions.checkin", "Check-in")}</span>
              </Button>
            )}

            {hasBalance && (
              <Button
                variant="outline"
                size="xs"
                className="h-8 gap-1 border-emerald-500/30 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/10"
                onClick={() => onOpenPaymentModal(reg)}
              >
                <DollarSign className="h-3.5 w-3.5 text-emerald-600" />
                <span>{tr("events.registrations.actions.pay", "Abonar")}</span>
              </Button>
            )}

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>{tr("events.registrations.actions.title", "Acciones")}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {isAttended ? (
                  <DropdownMenuItem disabled>
                    <CheckCircle2 className="h-4 w-4 mr-2 text-indigo-500" />
                    {tr("events.registrations.actions.already_attended", "Ya asistió")} ({reg.checked_in_at ? new Date(reg.checked_in_at).toLocaleTimeString() : "OK"})
                  </DropdownMenuItem>
                ) : (
                  <DropdownMenuItem onClick={() => onCheckIn(reg)}>
                    <UserCheck className="h-4 w-4 mr-2 text-indigo-500" />
                    {tr("events.registrations.actions.record_checkin", "Registrar Check-in")}
                  </DropdownMenuItem>
                )}

                <DropdownMenuItem onClick={() => onOpenPaymentModal(reg)}>
                  <DollarSign className="h-4 w-4 mr-2 text-emerald-500" />
                  {tr("events.registrations.actions.record_payment", "Registrar Pago / Abono")}
                </DropdownMenuItem>

                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="text-rose-600 dark:text-rose-400 focus:text-rose-600"
                  onClick={() => onCancelRegistration(reg)}
                >
                  <XCircle className="h-4 w-4 mr-2" />
                  {tr("events.registrations.actions.cancel_registration", "Cancelar Inscripción")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )
      },
    },
  ]
}
