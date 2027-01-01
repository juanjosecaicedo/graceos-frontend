import { z } from "zod";
import { DELIVERY_TYPES } from "../types/delivery";

const key = (name: string) => `eventCollections.validation.${name}`;

export const createDeliverySchema = (t: (key: string) => string) =>
  z.object({
    church_id: z.number().nullable().refine((value) => value !== null, t(key("church_required"))),
    type: z.enum(DELIVERY_TYPES),
    name: z.string().trim().min(1, t(key("name_required"))).max(100, t(key("max_100"))),
    address: z.string().trim().max(255, t(key("max_255"))),
    instructions: z.string().trim().max(500, t(key("max_500"))),
    cost: z.string().regex(/^\d{0,8}$/, t(key("amount_max"))),
    is_active: z.boolean(),
  }).refine(({ type, address }) => type === "shipping" || address, { path: ["address"], message: t(key("address_required")) });

export type DeliveryFormInput = z.input<ReturnType<typeof createDeliverySchema>>;
export type DeliveryFormValues = z.output<ReturnType<typeof createDeliverySchema>>;
