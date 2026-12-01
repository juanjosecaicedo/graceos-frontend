import type { TFunction } from "@/context/i18n-context";
import {
  getGenderLabel as getMemberGenderLabel,
  getMaritalLabel as getMemberMaritalLabel,
} from "./memberDetailHelpers";

export const getGenderLabel = (gender: string | null, t: TFunction) =>
  gender ? getMemberGenderLabel(gender, t) : "—";

export const getMaritalLabel = (status: string | null, t: TFunction) =>
  status ? getMemberMaritalLabel(status, t) : "—";
