import { z } from "zod";

type TFn = (key: string) => string;

export const createSmallGroupSchema = (t: TFn) =>
  z.object({
    name: z.string().min(2, t("small_groups.validation.name_min")),
    description: z.string().optional(),
    category: z.enum(["general", "youth", "couples", "men", "women", "kids"]),
    meeting_day: z.enum(["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]).optional(),
    meeting_time: z.string().optional(),
    address: z.string().optional(),
    capacity: z.number().int().min(1).optional(),
    leader_member_id: z.number().optional(),
    is_open: z.boolean(),
    status: z.enum(["active", "inactive"]),
  });

export type SmallGroupFormValues = z.infer<ReturnType<typeof createSmallGroupSchema>>;

export const createSmallGroupSessionSchema = (t: TFn) =>
  z.object({
    date: z.string().min(1, t("small_groups.validation.date_required")),
    topic: z.string().min(2, t("small_groups.validation.topic_min")),
    notes: z.string().optional(),
    visitors_count: z.number().int().min(0),
  });

export type SmallGroupSessionFormValues = z.infer<ReturnType<typeof createSmallGroupSessionSchema>>;
