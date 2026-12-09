import { CrudApi } from "@/lib/api/CrudApi";
import {
  CompetitionCandidatesResponse,
  CompetitionQuestion,
  CompetitionRoundsResponse,
  GroupCompetitionFilters,
  GroupCompetitionResource,
  GroupCompetitionsCollection,
  SaveCompetitionQuestionData,
  SaveGroupCompetitionData,
} from "../types";

/** Competitions between cells or churches, with their image, candidates and round questions. */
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

  publish(id: string) {
    return this.request<{ data: GroupCompetitionResource }>(`${this.resourcePath}/${id}/publish`, { method: "POST" });
  }

  uploadImage(id: string, image: File) {
    const body = new FormData();
    body.append("image", image);
    return this.request<{ data: { image_url: string } }>(`${this.resourcePath}/${id}/image`, { method: "POST", body });
  }

  deleteImage(id: string) {
    return this.request(`${this.resourcePath}/${id}/image`, { method: "DELETE" });
  }

  candidates(id: string, unitId?: number | null) {
    const query = unitId ? `?unit_id=${unitId}` : "";
    return this.request<CompetitionCandidatesResponse>(`${this.resourcePath}/${id}/candidates${query}`, { method: "GET" });
  }

  removeCandidate(id: string, candidateId: number) {
    return this.request(`${this.resourcePath}/${id}/candidates/${candidateId}`, { method: "DELETE" });
  }

  rounds(id: string) {
    return this.request<CompetitionRoundsResponse>(`${this.resourcePath}/${id}/questions`, { method: "GET" });
  }

  createQuestion(id: string, data: Partial<SaveCompetitionQuestionData>) {
    return this.request<{ data: CompetitionQuestion }>(`${this.resourcePath}/${id}/questions`, { method: "POST", body: JSON.stringify(data) });
  }

  updateQuestion(id: string, questionId: number, data: Partial<SaveCompetitionQuestionData>) {
    return this.request<{ data: CompetitionQuestion }>(`${this.resourcePath}/${id}/questions/${questionId}`, { method: "PUT", body: JSON.stringify(data) });
  }

  deleteQuestion(id: string, questionId: number) {
    return this.request(`${this.resourcePath}/${id}/questions/${questionId}`, { method: "DELETE" });
  }
}

export const groupCompetitionsApi = new GroupCompetitionsApi();
