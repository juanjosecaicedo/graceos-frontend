import { z } from "zod";
import { PAYMENT_METHODS } from "../types";
import { MANUAL_REASONS } from "../types/inventory";

type TFn = (key: string) => string;

const MAX_MONEY = 99_999_999;
const key = (name: string) => `eventCollections.validation.${name}`;

/** Los valores se escriben como texto con solo dígitos. */
const digits = (t: TFn, message: string) => z.string().regex(/^\d+$/, t(key(message)));
const money = (t: TFn) =>
  digits(t, "amount_required").refine((value) => Number(value) >= 1, t(key("amount_required"))).refine((value) => Number(value) <= MAX_MONEY, t(key("amount_max")));

const buyer = z.object({
  member_id: z.number().nullable(),
  person_name: z.string().nullable(),
  /** Lo que se muestra; no viaja a la API. */
  label: z.string(),
});

export const createCollectionSchema = (t: TFn) =>
  z.object({
    event_id: z.number().nullable().refine((value) => value !== null, t(key("event_required"))),
    name: z.string().trim().min(1, t(key("name_required"))).max(100, t(key("max_100"))),
    total_amount: z.string().regex(/^([1-9]\d{0,11})?$/, t(key("amount_max"))),
    description: z.string().trim().max(1000, t(key("max_1000"))),
  });

export const createItemSchema = (t: TFn) =>
  z.object({
    name: z.string().trim().min(1, t(key("name_required"))).max(100, t(key("max_100"))),
    price: digits(t, "price_required").refine((value) => Number(value) <= MAX_MONEY, t(key("amount_max"))),
    low_stock_threshold: z.string().regex(/^\d{0,5}$/, t(key("units_invalid"))),
    file_id: z.number().nullable(),
    image_url: z.string().nullable(),
    variants: z.array(z.object({
      variant_id: z.number().nullable(),
      name: z.string().trim().max(50, t(key("max_50"))),
      stock: z.string().regex(/^\d{1,5}$/, t(key("units_invalid"))),
    })),
  }).superRefine(({ variants }, context) => {
    const names = variants.map(({ name }) => name.toLowerCase());
    variants.forEach(({ name }, index) => {
      const message = variants.length > 1 && !name ? "variant_required" : name && names.indexOf(name.toLowerCase()) !== index ? "variant_repeated" : null;
      if (message) context.addIssue({ code: "custom", path: ["variants", index, "name"], message: t(key(message)) });
    });
  });

/** `total`: lo que vale la venta. */
export const createCheckoutSchema = (t: TFn, total: number) =>
  z.object({
    buyer,
    payment_method: z.enum(PAYMENT_METHODS),
    is_partial: z.boolean(),
    paid_amount: z.string().regex(/^\d*$/),
  }).superRefine(({ buyer: { member_id, person_name }, is_partial, paid_amount }, context) => {
    if (!is_partial) return;
    if (Number(paid_amount) >= total) context.addIssue({ code: "custom", path: ["paid_amount"], message: t(key("partial_max")) });
    if (!member_id && !person_name) context.addIssue({ code: "custom", path: ["buyer"], message: t(key("debtor_required")) });
  });

/** Un aporte, o un abono cuando hay un saldo que no se puede pasar. */
export const createPaymentSchema = (t: TFn, balance = MAX_MONEY) =>
  z.object({
    buyer,
    payment_method: z.enum(PAYMENT_METHODS),
    amount: money(t).refine((value) => Number(value) <= balance, t(key("balance_max"))),
  });

export const createMovementSchema = (t: TFn) =>
  z.object({
    variant_id: z.string().min(1, t(key("item_required"))),
    reason: z.enum(MANUAL_REASONS),
    quantity: z.string().regex(/^[1-9]\d{0,4}$/, t(key("quantity_invalid"))),
  });

export type CollectionFormInput = z.input<ReturnType<typeof createCollectionSchema>>;
export type CollectionFormValues = z.output<ReturnType<typeof createCollectionSchema>>;
export type ItemFormValues = z.infer<ReturnType<typeof createItemSchema>>;
export type CheckoutValues = z.infer<ReturnType<typeof createCheckoutSchema>>;
export type PaymentValues = z.infer<ReturnType<typeof createPaymentSchema>>;
export type MovementValues = z.infer<ReturnType<typeof createMovementSchema>>;
export type BuyerValue = z.infer<typeof buyer>;

export const NO_BUYER: BuyerValue = { member_id: null, person_name: null, label: "" };
