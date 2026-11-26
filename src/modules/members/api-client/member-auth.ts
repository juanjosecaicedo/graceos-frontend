import { ApiRequestError, BaseApi } from "@/lib/api/baseApi"
import type { MemberLookupData } from "@/modules/members/types/visitors"

export const MEMBER_SESSION_EXPIRED = "member-session-expired"

class MemberAuthApi extends BaseApi {
  constructor() {
    super("/api/member/auth")
  }

  requestCode(documentNumber: string) {
    return this.request<{ message: string; data: { challenge_id: string } }>("/request-code", {
      method: "POST",
      body: JSON.stringify({ document_number: documentNumber }),
    })
  }

  verifyCode(challengeId: string, code: string) {
    return this.request<{ data: MemberLookupData }>("/verify-code", {
      method: "POST",
      body: JSON.stringify({ challenge_id: challengeId, code }),
    })
  }

  me() {
    return this.request<{ data: MemberLookupData }>("/me")
  }

  logout() {
    return this.request("/logout", { method: "POST" })
  }
}

export const memberAuthApi = new MemberAuthApi()

/** For APIs that act as the member: a 401 means the session is over. */
export abstract class MemberBoundApi extends BaseApi {
  public async request<T = unknown>(endpoint: string, options: RequestInit = {}): Promise<T> {
    try {
      return await super.request<T>(endpoint, options)
    } catch (error) {
      if (error instanceof ApiRequestError && error.status === 401) {
        window.dispatchEvent(new Event(MEMBER_SESSION_EXPIRED))
      }
      throw error
    }
  }
}
