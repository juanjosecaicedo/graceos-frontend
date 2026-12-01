import { Badge } from "@/components/ui/badge";
import {
  EventRegistrationPaymentStatus,
  EventRegistrationStatus,
} from "@/modules/events/types";

const STATUS_STYLE_MAP: Record<string, { key: string; fallback: string; className: string }> = {
  confirmed: {
    key: "events.registrations.status_confirmed",
    fallback: "Confirmado",
    className: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30 font-medium text-xs",
  },
  pending: {
    key: "events.registrations.status_pending",
    fallback: "Pendiente",
    className: "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30 font-medium text-xs",
  },
  waitlisted: {
    key: "events.registrations.status_waitlisted",
    fallback: "Lista de Espera",
    className: "bg-orange-500/15 text-orange-700 dark:text-orange-400 border-orange-500/30 font-medium text-xs",
  },
  attended: {
    key: "events.registrations.status_attended",
    fallback: "Asistió",
    className: "bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 border-indigo-500/30 font-medium text-xs",
  },
  cancelled: {
    key: "events.registrations.status_cancelled",
    fallback: "Cancelado",
    className: "bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/30 font-medium text-xs",
  },
};

export function getRegistrationStatusBadge(
  status: EventRegistrationStatus | string,
  t?: (key: string) => string,
) {
  const tr = (key: string, fallback: string) => (t ? t(key) || fallback : fallback);
  const config = STATUS_STYLE_MAP[status.toLowerCase()];
  if (!config) {
    return <Badge variant="secondary" className="text-xs">{status}</Badge>;
  }
  return (
    <Badge variant="outline" className={config.className}>
      {tr(config.key, config.fallback)}
    </Badge>
  );
}

export function getPaymentStatusBadge(
  paymentStatus: EventRegistrationPaymentStatus | string,
  balanceDue: number = 0,
  t?: (key: string) => string,
) {
  const tr = (key: string, fallback: string) => (t ? t(key) || fallback : fallback);
  switch (paymentStatus) {
    case "paid":
      return (
        <Badge className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs">
          {tr("events.registrations.payment_paid", "Pagado")}
        </Badge>
      );
    case "partial":
      return (
        <Badge variant="outline" className="border-blue-500 text-blue-600 dark:text-blue-400 bg-blue-500/10 text-xs">
          {tr("events.registrations.payment_partial", "Parcial")} (Saldo: ${balanceDue.toLocaleString()})
        </Badge>
      );
    case "pending":
      return (
        <Badge variant="outline" className="border-amber-500 text-amber-600 dark:text-amber-400 bg-amber-500/10 text-xs">
          {tr("events.registrations.payment_pending", "Por Pagar")} (${balanceDue.toLocaleString()})
        </Badge>
      );
    case "free":
      return (
        <Badge variant="secondary" className="text-xs">
          {tr("events.registrations.payment_free", "Gratis")}
        </Badge>
      );
    case "refunded":
      return (
        <Badge variant="outline" className="border-purple-500 text-purple-600 bg-purple-500/10 text-xs">
          {tr("events.registrations.payment_refunded", "Reembolsado")}
        </Badge>
      );
    default:
      return <Badge variant="outline" className="text-xs">{paymentStatus}</Badge>;
  }
}
