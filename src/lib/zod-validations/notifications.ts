import { z } from "zod";
import { RECIPIENT_SEGMENT_TYPES } from "@/types/notifications";

const recipientSegmentSchema = z.object({
  type: z.enum(RECIPIENT_SEGMENT_TYPES),
  ids: z.array(z.number()).min(1, "Selecciona al menos una opción."),
});

export const notificationRecipientsSchema = z
  .object({
    mode: z.enum(["all", "local_church", "custom"]),
    segments: z.array(recipientSegmentSchema).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.mode !== "custom") return;

    if (!data.segments || data.segments.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Debes agregar al menos un grupo de destinatarios.",
        path: ["segments"],
      });
      return;
    }

    const seen = new Set<string>();
    data.segments.forEach((segment, index) => {
      if (seen.has(segment.type)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Ese tipo de destinatario ya fue agregado.",
          path: ["segments", index, "type"],
        });
      }
      seen.add(segment.type);
    });
  });
