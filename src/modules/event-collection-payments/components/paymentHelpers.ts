import type { EventCollectionPaymentResource, PaymentMethod, PaymentStatus } from "../types";

export const getPaymentMethodLabel = (method: PaymentMethod | string, t: (key: string) => string) => {
  switch (method) {
    case "cash":
      return t("eventCollections.payments.method_cash");
    case "transfer":
      return t("eventCollections.payments.method_transfer");
    case "card":
      return t("eventCollections.payments.method_card");
    case "check":
      return t("eventCollections.payments.method_check");
    case "other":
      return t("eventCollections.payments.method_other");
    default:
      return method;
  }
};

export const getPaymentStatusLabel = (status: PaymentStatus | string, t: (key: string) => string) => {
  switch (status) {
    case "completed":
      return t("eventCollections.payments.status_completed");
    case "pending":
      return t("eventCollections.payments.status_pending");
    case "cancelled":
      return t("eventCollections.payments.status_cancelled");
    default:
      return status;
  }
};

export const getPaymentDisplayName = (payment: EventCollectionPaymentResource) => {
  const attrs = payment.attributes;
  if (attrs.member?.data) {
    return `${attrs.member.data.first_name} ${attrs.member.data.last_name}`;
  }
  return attrs.person_name || "—";
};
