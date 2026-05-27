import { z } from "zod";

export const notificationRecipientsSchema = z.object({
  option: z.enum([
    "districts",
    "district_coordinators",
    "members",
    "churches",
    "teams",
    "team_leaders",
    "church_leaders",
    "responsible",
    "shepherds",
    "local_church",
    "all"
  ]),
  district_ids: z.array(z.number()).optional(),
  district_coordinator_ids: z.array(z.number()).optional(),
  member_ids: z.array(z.number()).optional(),
  church_ids: z.array(z.number()).optional(),
  team_ids: z.array(z.number()).optional(),
  team_leader_ids: z.array(z.number()).optional(),
  church_leader_ids: z.array(z.number()).optional(),
  responsible_ids: z.array(z.number()).optional(),
  shepherd_ids: z.array(z.number()).optional(),
}).superRefine((data, ctx) => {
  const map: Record<string, { ids?: number[]; message: string; path: string }> = {
    districts: {
      ids: data.district_ids,
      message: "Debes seleccionar al menos un distrito.",
      path: "district_ids",
    },
    district_coordinators: {
      ids: data.district_coordinator_ids,
      message: "Debes seleccionar al menos un coordinador de distrito.",
      path: "district_coordinator_ids",
    },
    members: {
      ids: data.member_ids,
      message: "Debes seleccionar al menos un miembro.",
      path: "member_ids",
    },
    churches: {
      ids: data.church_ids,
      message: "Debes seleccionar al menos una iglesia.",
      path: "church_ids",
    },
    teams: {
      ids: data.team_ids,
      message: "Debes seleccionar al menos un equipo.",
      path: "team_ids",
    },
    team_leaders: {
      ids: data.team_leader_ids,
      message: "Debes seleccionar al menos un líder de equipo.",
      path: "team_leader_ids",
    },
    church_leaders: {
      ids: data.church_leader_ids,
      message: "Debes seleccionar al menos un líder de iglesia.",
      path: "church_leader_ids",
    },
    responsible: {
      ids: data.responsible_ids,
      message: "Debes seleccionar al menos un responsable.",
      path: "responsible_ids",
    },
    shepherds: {
      ids: data.shepherd_ids,
      message: "Debes seleccionar al menos un pastor.",
      path: "shepherd_ids",
    },
  };

  const config = map[data.option];
  if (config && (!config.ids || config.ids.length === 0)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: config.message,
      path: [config.path],
    });
  }
});
