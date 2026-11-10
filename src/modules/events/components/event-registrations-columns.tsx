"use client";

import { ColumnDef } from "@tanstack/react-table";
import { EventRegistration } from "@/modules/events/types";
import {
  getPaymentStatusBadge,
  getRegistrationStatusBadge,
} from "./registrations/registrationBadges";
import {
  RegistrationContactCell,
  RegistrationParticipantCell,
} from "./registrations/RegistrationParticipantCell";

export { getRegistrationStatusBadge, getPaymentStatusBadge };

export function getEventRegistrationsColumns(
  t: (key: string) => string,
): ColumnDef<EventRegistration>[] {
  const tr = (key: string, fallback: string) => t(key) || fallback;

  return [
    {
      accessorKey: "registration_code",
      header: tr("events.registrations.columns.code", "Código"),
      cell: ({ row }) => (
        <div className="font-mono font-bold text-xs bg-muted/60 px-2 py-1 rounded-md border border-border w-max">
          {row.original.registration_code}
        </div>
      ),
    },
    {
      accessorKey: "participant",
      header: tr("events.registrations.columns.participant", "Participante"),
      cell: ({ row }) => <RegistrationParticipantCell reg={row.original} tr={tr} />,
    },
    {
      accessorKey: "contact",
      header: tr("events.registrations.columns.contact", "Contacto"),
      cell: ({ row }) => <RegistrationContactCell reg={row.original} tr={tr} />,
    },
    {
      accessorKey: "status",
      header: tr("events.registrations.columns.status", "Estado"),
      cell: ({ row }) => getRegistrationStatusBadge(row.original.status, t),
    },
    {
      accessorKey: "payment_status",
      header: tr("events.registrations.columns.payment_status", "Estado de Pago & Saldo"),
      cell: ({ row }) =>
        getPaymentStatusBadge(row.original.payment_status, row.original.balance_due, t),
    },
    {
      accessorKey: "registered_at",
      header: tr("events.registrations.columns.registered_at", "Fecha Registro"),
      cell: ({ row }) => {
        const dateStr = row.original.registered_at;
        if (!dateStr) return "-";
        return (
          <span className="text-xs font-mono text-muted-foreground">
            {new Date(dateStr).toLocaleDateString()}
          </span>
        );
      },
    },
  ];
}
