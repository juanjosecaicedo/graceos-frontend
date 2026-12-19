import { z } from "zod";

type TFn = (key: string) => string;

export const createStationCheckinSchema = (t: TFn) =>
  z.object({
    children: z.array(z.object({
      member_id: z.number(),
      selected: z.boolean(),
      kid_room_id: z.number().nullable(),
      note: z.string().trim().max(500, t("kids_checkin.validation.note_max")),
    })),
  }).refine((v) => v.children.some((child) => child.selected), {
    path: ["children"],
    message: t("kids_checkin.validation.select_child"),
  });

export type StationCheckinFormValues = z.infer<ReturnType<typeof createStationCheckinSchema>>;

export const createScanSchema = (t: TFn) =>
  z.object({ qr_token: z.string().trim().min(1, t("kids_checkin.validation.qr_required")).max(64) });

export type ScanFormValues = z.infer<ReturnType<typeof createScanSchema>>;
