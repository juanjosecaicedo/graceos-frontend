import type { TFunction } from "@/context/i18n-context";
import { getAcronym } from "@/lib/utils";
import type { MemberSectionKey } from "../hooks/useMemberForm";
import type { DocumentTypes, MemberAttributes } from "../types/members";
import { formatLongDate, getDocumentTypeLabel, getGenderLabel, prettifyTag, toTagList } from "./memberDetailHelpers";
import { getMemberMaritalLabel, yearsSince } from "./memberProfile";

interface DetailGroup {
  key: "identity" | "church_life" | "service";
  /** Section of the edit form that holds these fields. */
  section: MemberSectionKey;
  items: { label: string; value?: string | null }[];
}

export function getDetailGroups(attrs: MemberAttributes, t: TFunction, locale: string): DetailGroup[] {
  const documentType = attrs.document_type
    && (getAcronym(attrs.document_type as DocumentTypes) ?? getDocumentTypeLabel(attrs.document_type, t));
  const age = yearsSince(attrs.birth_date);
  const birthDate = formatLongDate(attrs.birth_date, locale);
  const tags = (value: MemberAttributes["skills"]) => toTagList(value).map(prettifyTag).join(", ");
  // The edit form has no city nor occupation yet, so they only show when known.
  const optional = (["occupation", "city"] as const)
    .filter((key) => attrs[key])
    .map((key) => ({ label: t(`members.profile.details.${key}`), value: attrs[key] }));

  return [
    {
      key: "identity",
      section: "personal",
      items: [
        { label: t("members.detail.document"), value: attrs.document_number && [documentType, attrs.document_number].filter(Boolean).join(" ") },
        { label: t("members.detail.birth_date"), value: birthDate && age !== null ? t("members.profile.details.birth_date_age", { date: birthDate, age }) : birthDate },
        { label: t("members.detail.gender"), value: attrs.gender && getGenderLabel(attrs.gender, t) },
        { label: t("members.detail.marital_status"), value: getMemberMaritalLabel(attrs, t) },
        ...optional,
      ],
    },
    {
      key: "church_life",
      section: "ministerial",
      items: [
        { label: t("members.detail.church"), value: attrs.church?.data?.name },
        { label: t("members.detail.membership_date"), value: formatLongDate(attrs.membership_date, locale) },
        { label: t("members.profile.journey.decision"), value: attrs.made_decision ? formatLongDate(attrs.decision_date, locale) ?? t("common.yes") : null },
        { label: t("members.profile.journey.baptism"), value: attrs.baptized ? formatLongDate(attrs.baptism_date, locale) ?? t("common.yes") : null },
      ],
    },
    {
      key: "service",
      section: "ministerial",
      items: [
        { label: t("members.detail.skills"), value: tags(attrs.skills) },
        { label: t("members.detail.availability"), value: tags(attrs.availability) },
      ],
    },
  ];
}
