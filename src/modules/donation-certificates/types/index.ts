import { ApiCollection, ApiMeta, ApiResource } from "@/types/Api";

export interface DonationCertificateAttributes {
  church_id: number;
  member_id: number;
  year: number;
  total_amount: number | string;
  certificate_number: string;
  verification_hash: string;
  sent_via: string | null;
  sent_at: string | null;
  generated_by: number | null;
  member_name: string | null;
  church_name: string | null;
  created_at: string;
}

export type DonationCertificateResource = ApiResource<DonationCertificateAttributes>;
export type DonationCertificatesCollection = ApiCollection<
  DonationCertificateAttributes,
  ApiMeta<DonationCertificateResource>
>;

export interface DonationCertificateFilters extends Record<string, unknown> {
  year?: number;
  member_id?: number;
  church_id?: number;
  page?: number;
  per_page?: number;
}

export interface GenerateDonationCertificateData {
  member_id: number;
  year: number;
  send_notification?: boolean;
}

export const donationCertificateKeys = {
  all: ["donation-certificates"] as const,
  lists: () => ["donation-certificates", "lists"] as const,
  list: (filters: DonationCertificateFilters) =>
    ["donation-certificates", "lists", filters] as const,
};
