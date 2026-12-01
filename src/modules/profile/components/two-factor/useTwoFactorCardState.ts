import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "@/context/i18n-context";
import { extractFirstFieldError, useTwoFactorMutations } from "@/modules/profile/hooks/useTwoFactorMutations";
import type { TwoFactorSetupResponse } from "@/types/profile";
import { downloadRecoveryCodes } from "./twoFactorUtils";
import { getConfirmSchema, getPasswordConfirmSchema, type ConfirmFormValues, type PasswordConfirmFormValues } from "./twoFactorSchemas";

export function useTwoFactorCardState(email: string) {
  const { t } = useTranslation();
  const mutations = useTwoFactorMutations();
  const [setupData, setSetupData] = useState<TwoFactorSetupResponse | null>(null);
  const [isSetupDialogOpen, setIsSetupDialogOpen] = useState(false);
  const [recoveryCodes, setRecoveryCodes] = useState<string[] | null>(null);
  const [isRecoveryCodesOpen, setIsRecoveryCodesOpen] = useState(false);
  const [isRegenerateDialogOpen, setIsRegenerateDialogOpen] = useState(false);
  const [isDisableDialogOpen, setIsDisableDialogOpen] = useState(false);

  const confirmSchema = useMemo(() => getConfirmSchema(t), [t]);
  const passwordConfirmSchema = useMemo(() => getPasswordConfirmSchema(t), [t]);

  const confirmForm = useForm<ConfirmFormValues>({ resolver: zodResolver(confirmSchema), defaultValues: { code: "" } });
  const disableForm = useForm<PasswordConfirmFormValues>({ resolver: zodResolver(passwordConfirmSchema), defaultValues: { current_password: "" } });
  const regenerateForm = useForm<PasswordConfirmFormValues>({ resolver: zodResolver(passwordConfirmSchema), defaultValues: { current_password: "" } });

  const handleStartSetup = async () => {
    try {
      const res = await mutations.setupTwoFactor.mutateAsync();
      setSetupData(res);
      confirmForm.reset({ code: "" });
      setIsSetupDialogOpen(true);
    } catch { /* toast handled in hook */ }
  };

  const handleConfirmSetup = async (values: ConfirmFormValues) => {
    if (mutations.confirmTwoFactor.isPending) return;
    try {
      const res = await mutations.confirmTwoFactor.mutateAsync({ code: values.code });
      setIsSetupDialogOpen(false);
      setSetupData(null);
      confirmForm.reset({ code: "" });
      setRecoveryCodes(res.recovery_codes);
      setIsRecoveryCodesOpen(true);
    } catch (error) {
      confirmForm.reset({ code: "" });
      confirmForm.setError("code", { message: extractFirstFieldError(error) || t("two_factor.messages.confirm_error") });
    }
  };

  const handleDisableSubmit = async (values: PasswordConfirmFormValues) => {
    try {
      await mutations.disableTwoFactor.mutateAsync({ current_password: values.current_password });
      setIsDisableDialogOpen(false);
      disableForm.reset({ current_password: "" });
    } catch (error) {
      disableForm.setError("current_password", { message: extractFirstFieldError(error) || t("two_factor.messages.disable_error") });
    }
  };

  const handleRegenerateSubmit = async (values: PasswordConfirmFormValues) => {
    try {
      const res = await mutations.regenerateRecoveryCodes.mutateAsync({ current_password: values.current_password });
      setIsRegenerateDialogOpen(false);
      regenerateForm.reset({ current_password: "" });
      setRecoveryCodes(res.recovery_codes);
      setIsRecoveryCodesOpen(true);
    } catch (error) {
      regenerateForm.setError("current_password", { message: extractFirstFieldError(error) || t("two_factor.messages.regenerate_error") });
    }
  };

  return {
    setupData, isSetupDialogOpen, setIsSetupDialogOpen,
    recoveryCodes, setRecoveryCodes, isRecoveryCodesOpen, setIsRecoveryCodesOpen,
    isRegenerateDialogOpen, setIsRegenerateDialogOpen,
    isDisableDialogOpen, setIsDisableDialogOpen,
    confirmForm, disableForm, regenerateForm,
    handleStartSetup, handleConfirmSetup, handleDisableSubmit, handleRegenerateSubmit,
    handleDownloadRecoveryCodes: () => recoveryCodes && downloadRecoveryCodes(recoveryCodes, email),
    ...mutations,
  };
}
