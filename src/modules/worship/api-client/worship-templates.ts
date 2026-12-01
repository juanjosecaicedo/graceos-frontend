import { BaseApi } from "@/lib/api/baseApi";
import {
  SaveWorshipReminderRulePayload,
  SaveWorshipTemplatePayload,
  WorshipReminderRuleResource,
  WorshipTemplatePlanResponse,
  WorshipTemplateResource,
} from "../types";

export class WorshipTemplatesApi extends BaseApi {
  constructor() {
    super("/api/worship/");
  }

  getTemplates(church_id: number) {
    return this.request<{ data: WorshipTemplateResource[] }>(
      `templates?church_id=${church_id}`,
    );
  }

  getTemplate(id: string | number) {
    return this.request<{ data: WorshipTemplateResource }>(`templates/${id}`);
  }

  createTemplate(payload: SaveWorshipTemplatePayload) {
    return this.request<{ data: WorshipTemplateResource }>("templates", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  updateTemplate(id: string | number, payload: SaveWorshipTemplatePayload) {
    return this.request<{ data: WorshipTemplateResource }>(`templates/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  }

  deleteTemplate(id: string | number) {
    return this.request<{ message: string }>(`templates/${id}`, { method: "DELETE" });
  }

  createPlanFromTemplate(
    templateId: string | number,
    payload: {
      event_id?: number | null;
      service_id?: number | null;
      date?: string | null;
      title?: string | null;
      notes?: string | null;
    },
  ) {
    return this.request<WorshipTemplatePlanResponse>(`templates/${templateId}/plans`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  getReminderRules(church_id: number) {
    return this.request<{ data: WorshipReminderRuleResource[] }>(
      `reminder-rules?church_id=${church_id}`,
    );
  }

  createReminderRule(payload: SaveWorshipReminderRulePayload) {
    return this.request<{ data: WorshipReminderRuleResource }>("reminder-rules", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  updateReminderRule(id: string | number, payload: Partial<SaveWorshipReminderRulePayload>) {
    return this.request<{ data: WorshipReminderRuleResource }>(`reminder-rules/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  }

  deleteReminderRule(id: string | number) {
    return this.request<{ message: string }>(`reminder-rules/${id}`, { method: "DELETE" });
  }
}

export const worshipTemplatesApi = new WorshipTemplatesApi();
