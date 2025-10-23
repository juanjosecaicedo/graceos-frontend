import {z} from "zod";

export const baseQuerySchema = z.object({
  search: z.string().optional(),
  page: z.coerce.number().min(1).default(1),
  perPage: z.coerce.number().min(1).max(100).default(10),
  orderDirection: z.enum(["asc", "desc"]).optional(),
})