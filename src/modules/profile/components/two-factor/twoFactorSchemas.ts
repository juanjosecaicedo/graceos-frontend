import { z } from "zod";
import type { TFunction } from "@/context/i18n-context";

export const getConfirmSchema = (t: TFunction) =>
  z.object({
    code: z.string().regex(/^\d{6}$/, t("two_factor.setup_dialog.code_required")),
  });

export const getPasswordConfirmSchema = (t: TFunction) =>
  z.object({
    current_password: z.string().min(1, t("two_factor.disable_dialog.password_required")),
  });

export type ConfirmFormValues = { code: string };
export type PasswordConfirmFormValues = { current_password: string };
