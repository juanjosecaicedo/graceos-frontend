import { CrudApi } from "@/lib/api/CrudApi"
import {
  CommunicationTemplateKeysResponse,
  CommunicationTemplateResource,
  CommunicationTemplatesCollection,
  CreateData,
  EntityTypesResponse,
  EntityVariables,
  Filters,
  UpdateData,
} from "../types"

class CommunicationTemplatesApi extends CrudApi<
  { data: CommunicationTemplateResource },
  CommunicationTemplatesCollection,
  Filters,
  CreateData,
  UpdateData
> {
  constructor() {
    super('/api/', 'communication-templates')
  }

  async getEntityTypes(): Promise<EntityTypesResponse> {
    return this.request<EntityTypesResponse>(`${this.resourcePath}/entities`)
  }

  async getEntityVariables(entityType: string): Promise<EntityVariables> {
    return this.request<EntityVariables>(`${this.resourcePath}/entity-variables/${entityType}`)
  }

  async assignPreloaded(data: { church_id: number; locale: string }): Promise<{ message: string }> {
    return this.request<{ message: string }>(`${this.resourcePath}/assign-preloaded`, {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async getCommunicationTemplateKeys(): Promise<CommunicationTemplateKeysResponse> {
    return this.request<CommunicationTemplateKeysResponse>(`${this.resourcePath}/keys`)
  }
}

export const communicationTemplatesApi = new CommunicationTemplatesApi()
