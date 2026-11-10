"use client";

import { useTranslation } from "@/context/i18n-context";
import { TwoFactorStatusCard } from "./two-factor/TwoFactorStatusCard";
import { TwoFactorSetupDialog } from "./two-factor/TwoFactorSetupDialog";
import { TwoFactorRecoveryCodesDialog } from "./two-factor/TwoFactorRecoveryCodesDialog";
import { TwoFactorPasswordConfirmDialog } from "./two-factor/TwoFactorPasswordConfirmDialog";
import { useTwoFactorCardState } from "./two-factor/useTwoFactorCardState";

interface TwoFactorCardProps {
  has2faEnabled: boolean;
  email: string;
}

export function TwoFactorCard({ has2faEnabled, email }: TwoFactorCardProps) {
  const { t } = useTranslation();
  const state = useTwoFactorCardState(email);

  return (
    <>
      <TwoFactorStatusCard
        has2faEnabled={has2faEnabled}
        isPending={state.setupTwoFactor.isPending}
        onStartSetup={state.handleStartSetup}
        onOpenRegenerate={() => {
          state.regenerateForm.reset({ current_password: "" });
          state.regenerateForm.clearErrors();
          state.setIsRegenerateDialogOpen(true);
        }}
        onOpenDisable={() => {
          state.disableForm.reset({ current_password: "" });
          state.disableForm.clearErrors();
          state.setIsDisableDialogOpen(true);
        }}
      />

      <TwoFactorSetupDialog
        isOpen={state.isSetupDialogOpen}
        onOpenChange={state.setIsSetupDialogOpen}
        setupData={state.setupData}
        form={state.confirmForm}
        isConfirming={state.confirmTwoFactor.isPending}
        onConfirm={state.handleConfirmSetup}
      />

      <TwoFactorRecoveryCodesDialog
        isOpen={state.isRecoveryCodesOpen}
        onOpenChange={state.setIsRecoveryCodesOpen}
        recoveryCodes={state.recoveryCodes}
        onClose={() => {
          state.setIsRecoveryCodesOpen(false);
          state.setRecoveryCodes(null);
        }}
        onDownload={state.handleDownloadRecoveryCodes}
      />

      <TwoFactorPasswordConfirmDialog
        isOpen={state.isRegenerateDialogOpen}
        onOpenChange={state.setIsRegenerateDialogOpen}
        form={state.regenerateForm}
        onSubmit={state.handleRegenerateSubmit}
        isPending={state.regenerateRecoveryCodes.isPending}
        title={t("two_factor.recovery_dialog.regenerate_title")}
        description={t("two_factor.recovery_dialog.regenerate_description")}
        confirmLabel={t("two_factor.recovery_dialog.regenerate_confirm")}
        pendingLabel={t("two_factor.recovery_dialog.regenerating")}
      />

      <TwoFactorPasswordConfirmDialog
        isOpen={state.isDisableDialogOpen}
        onOpenChange={state.setIsDisableDialogOpen}
        form={state.disableForm}
        onSubmit={state.handleDisableSubmit}
        isPending={state.disableTwoFactor.isPending}
        title={t("two_factor.disable_dialog.title")}
        description={t("two_factor.disable_dialog.description")}
        confirmLabel={t("two_factor.disable_dialog.confirm_button")}
        pendingLabel={t("two_factor.disable_dialog.disabling")}
        isDestructive
      />
    </>
  );
}
