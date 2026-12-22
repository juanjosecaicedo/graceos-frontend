import { BaseApi } from "@/lib/api/baseApi";
import {
  KidAlertData, KidCheckinBatchResource, KidCheckinResource, KidCheckoutData, KidGuardianAlert,
  KidPickupPersonResource, KidPickupRequestResource, KidsCheckinLive, KidsCheckinSettings,
  StationCheckinData, StationFamily, TodayService, UpdateKidsCheckinSettingsData,
} from "../types";

const q = (params: Record<string, unknown>) =>
  new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== "").map(([k, v]) => [k, String(v)])
  ).toString();
const post = (body: unknown): RequestInit => ({ method: "POST", body: JSON.stringify(body) });

export type CheckinDetail = { data: KidCheckinResource; meta: { pickup_people: KidPickupPersonResource[]; require_code: boolean } };
export type CheckoutResult = { data: KidCheckinResource | KidPickupRequestResource; message: string };

/** Station, rooms, hand-over and live view of the kids check-in. */
class KidsCheckinApi extends BaseApi {
  constructor() {
    super("/api");
  }

  settings = (churchId?: number) => this.request<{ data: KidsCheckinSettings }>(`/kids-checkin/settings?${q({ church_id: churchId })}`);
  updateSettings = (data: UpdateKidsCheckinSettingsData) =>
    this.request<{ data: KidsCheckinSettings }>("/kids-checkin/settings", { method: "PUT", body: JSON.stringify(data) });
  live = (churchId?: number) => this.request<{ data: KidsCheckinLive }>(`/kids-checkin/live?${q({ church_id: churchId })}`);
  services = (churchId?: number) => this.request<{ data: TodayService[] }>(`/kids-checkin/services?${q({ church_id: churchId })}`);
  searchFamilies = (churchId: number | undefined, term: string) =>
    this.request<{ data: StationFamily[] }>(`/kids-checkin/families?${q({ church_id: churchId, q: term })}`);
  scan = (qrToken: string) => this.request<{ data: StationFamily }>("/kids-checkin/scan", post({ qr_token: qrToken }));
  checkIn = (data: StationCheckinData) => this.request<{ data: KidCheckinBatchResource }>("/kids-checkin/checkins", post(data));
  roster = (roomId: string | number) => this.request<{ data: KidCheckinResource[] }>(`/kid-rooms/${roomId}/roster`);
  checkin = (id: string | number) => this.request<CheckinDetail>(`/kid-checkins/${id}`);
  alert = (id: string | number, data: KidAlertData) =>
    this.request<{ data: { attributes: KidGuardianAlert } }>(`/kid-checkins/${id}/alerts`, post(data));
  verifyCode = (id: string | number, code: string) =>
    this.request<{ data: { matches: boolean } }>(`/kid-checkins/${id}/verify-code`, post({ code }));
  checkout = (id: string | number, data: KidCheckoutData) => this.request<CheckoutResult>(`/kid-checkins/${id}/checkout`, post(data));
  decide = (id: string | number, decision: "approve" | "reject") =>
    this.request<{ data: KidPickupRequestResource }>(`/kid-pickup-requests/${id}/decide`, post({ decision }));
  photoUrl = (personId: string | number) => `/api/kid-pickup-people/${personId}/photo`;
}

export const kidsCheckinApi = new KidsCheckinApi();
