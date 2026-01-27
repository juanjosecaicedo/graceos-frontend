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
  districtIds: z.array(z.number()).optional(),
  districtCoordinatorIds: z.array(z.number()).optional(),
  memberIds: z.array(z.number()).optional(),
  churchIds: z.array(z.number()).optional(),
  teamIds: z.array(z.number()).optional(),
  teamLeaderIds: z.array(z.number()).optional(),
  churchLeaderIds: z.array(z.number()).optional(),
  responsibleIds: z.array(z.number()).optional(),
  shepherdIds: z.array(z.number()).optional(),
}).superRefine((data, ctx) => {
  const map: Record<string, { ids?: number[]; message: string; path: string }> = {
    districts: {
      ids: data.districtIds,
      message: "Debes seleccionar al menos un distrito.",
      path: "districtIds",
    },
    district_coordinators: {
      ids: data.districtCoordinatorIds,
      message: "Debes seleccionar al menos un coordinador de distrito.",
      path: "districtCoordinatorIds",
    },
    members: {
      ids: data.memberIds,
      message: "Debes seleccionar al menos un miembro.",
      path: "memberIds",
    },
    churches: {
      ids: data.churchIds,
      message: "Debes seleccionar al menos una iglesia.",
      path: "churchIds",
    },
    teams: {
      ids: data.teamIds,
      message: "Debes seleccionar al menos un equipo.",
      path: "teamIds",
    },
    team_leaders: {
      ids: data.teamLeaderIds,
      message: "Debes seleccionar al menos un líder de equipo.",
      path: "teamLeaderIds",
    },
    church_leaders: {
      ids: data.churchLeaderIds,
      message: "Debes seleccionar al menos un líder de iglesia.",
      path: "churchLeaderIds",
    },
    responsible: {
      ids: data.responsibleIds,
      message: "Debes seleccionar al menos un responsable.",
      path: "responsibleIds",
    },
    shepherds: {
      ids: data.shepherdIds,
      message: "Debes seleccionar al menos un pastor.",
      path: "shepherdIds",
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
