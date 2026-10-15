import {z} from "zod";
import {baseQuerySchema} from "@/lib/zod-validations/base";

export const districtsSchema = z.object({
  name: z.string().min(1, {
    message: "El nombre es obligatorio",
  }).max(255),
  description: z.string().max(255),
});

export type DistrictsFormData = z.infer<typeof districtsSchema>;
export const districtsQuerySchema = baseQuerySchema.extend({})