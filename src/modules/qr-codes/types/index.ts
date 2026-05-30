import { ApiCollection, ApiResource, BaseFilters } from "@/types/Api"

export interface QRSettings {
  size: number
  margin: number
  fg_color: string
  bg_color: string
  frame_color: string
  gradient_start_color: string
  gradient_end_color: string
  error_level: string
  corner_style: string
  dot_style: string
  gradient_type: string
  gradient_direction: string
  border_radius: number
  logo_size: number
  frame_text: string
  logo_url: string
  has_frame: boolean
  has_gradient: boolean
  has_logo: boolean
}

export interface QrCodeAttributes {
  name: string
  type: string
  content: string | null
  qr_code: string | null
  settings: QRSettings
  user_id: number
  created_at: string
  updated_at: string
}

export type QrCodeResource = ApiResource<QrCodeAttributes>
export type QrCodesCollection = ApiCollection<QrCodeAttributes>

export interface Filters extends BaseFilters {}

export interface CreateData {
  name: string
  type: string
  content: string
  qr_code: string
  settings: QRSettings
}

export interface UpdateData extends Partial<CreateData> {
  id: string | number
}

export const DEFAULT_QR_SETTINGS: QRSettings = {
  size: 256,
  margin: 1,
  fg_color: "#000000",
  bg_color: "#FFFFFF",
  frame_color: "#000000",
  gradient_start_color: "#000000",
  gradient_end_color: "#666666",
  error_level: "M",
  corner_style: "square",
  dot_style: "square",
  gradient_type: "linear",
  gradient_direction: "to-right",
  border_radius: 0,
  logo_size: 60,
  frame_text: "",
  logo_url: "",
  has_frame: false,
  has_gradient: false,
  has_logo: false,
}
