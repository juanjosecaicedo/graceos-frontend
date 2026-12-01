import {
  CheckCircle2,
  XCircle,
  Send,
  FileText,
  AlertCircle,
  ShoppingCart,
  Receipt,
} from "lucide-react";
import { TFunction } from "@/context/i18n-context";

export const getStatusConfig = (t: TFunction) => ({
  draft: { label: t("invoices.status.draft"), icon: FileText, variant: "secondary" as const, color: "text-gray-500" },
  sent: { label: t("invoices.status.sent"), icon: Send, variant: "default" as const, color: "text-blue-500" },
  paid: { label: t("invoices.status.paid"), icon: CheckCircle2, variant: "default" as const, color: "text-green-500" },
  cancelled: { label: t("invoices.status.cancelled"), icon: XCircle, variant: "destructive" as const, color: "text-red-500" },
  error: { label: t("invoices.status.error"), icon: AlertCircle, variant: "destructive" as const, color: "text-red-500" },
});

export const getInvoiceTypeConfig = (t: TFunction) => ({
  sale: { label: t("invoices.type.sale"), icon: Receipt, variant: "default" as const },
  purchase: { label: t("invoices.type.purchase"), icon: ShoppingCart, variant: "secondary" as const },
});

