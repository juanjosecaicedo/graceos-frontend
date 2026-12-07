import { CrudApi } from "@/lib/api/CrudApi";
import {
  GroupCompetitionFilters,
  GroupCompetitionResource,
  GroupCompetitionsCollection,
  SaveGroupCompetitionData,
} from "../types";

/** Competitions between the cells of a church over the daily challenge. */
class GroupCompetitionsApi extends CrudApi<
  { data: GroupCompetitionResource },
  GroupCompetitionsCollection,
  GroupCompetitionFilters,
  SaveGroupCompetitionData,
  Partial<SaveGroupCompetitionData>
> {
  constructor() {
    super("/api", "/daily-challenges/group-competitions");
  }
}

export const groupCompetitionsApi = new GroupCompetitionsApi();
