import { BaseApi } from "@/lib/api/baseApi";
import { ApiResource } from "@/types/Api";
import { NotificationRecipients, RecipientSegmentType } from "@/types/notifications";

export interface DistrictAttributes {
  name: string
  description: string | null
  created_at: string
  updated_at: string
}

export interface RecipientMemberAttributes {
  id: number
  first_name: string
  last_name: string
  color: string
  email: string
}

export interface RecipientChurchAttributes {
  id: number
  name: string
  color: string
  type: string
}

export interface RecipientTeamAttributes {
  id: number
  name: string
  color: string
}

export type DistrictResource = ApiResource<DistrictAttributes>
export type RecipientMemberResource = ApiResource<RecipientMemberAttributes>
export type RecipientChurchResource = ApiResource<RecipientChurchAttributes>
export type RecipientTeamResource = ApiResource<RecipientTeamAttributes>

export interface RecipientsResponse<T> {
  data: ApiResource<T>[]
}

export type RecipientsPreviewPayload = NotificationRecipients & {
  church_id?: number | null
}

export interface RecipientsPreviewResponse {
  count: number
}

class RecipientsApi extends BaseApi {
  constructor() {
    super('/api/');
  }

  async getCatalog<T = RecipientMemberAttributes>(type: RecipientSegmentType): Promise<RecipientsResponse<T>> {
    return await this.request<RecipientsResponse<T>>(`recipients?type=${type}`, { method: 'GET' })
  }

  async preview(payload: RecipientsPreviewPayload): Promise<RecipientsPreviewResponse> {
    return await this.request<RecipientsPreviewResponse>('recipients/preview', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  }
}

export const recipientsApi = new RecipientsApi();
