import type { EventCollectionSaleResource } from "../types";

export const getSaleDisplayName = (sale: EventCollectionSaleResource) => {
  const attrs = sale.attributes;
  if (attrs.member?.data) {
    return `${attrs.member.data.first_name} ${attrs.member.data.last_name}`;
  }
  return attrs.person_name || "—";
};
