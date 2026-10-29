"use client";

import { useMemo, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import { z } from "zod";
import { toast } from "sonner";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  KeyRound,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  ShieldOff,
  Smartphone,
} from "lucide-react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { Spinner } from "@/components/ui/spinner";
import PasswordField from "@/components/password-field";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import { useTranslation } from "@/context/i18n-context";
import {
  extractFirstFieldError,
  useTwoFactorMutations,
} from "@/modules/profile/hooks/useTwoFactorMutations";
import type { TwoFactorSetupResponse } from "@/types/profile";

interface TwoFactorCardProps {
  has2faEnabled: boolean;
  email: string;
}

export function TwoFactorCard({ has2faEnabled, email }: TwoFactorCardProps) {
  const { t } = useTranslation();
  const {
    setupTwoFactor,
    confirmTwoFactor,
    disableTwoFactor,
    regenerateRecoveryCodes,
  } = useTwoFactorMutations();

  const [setupData, setSetupData] = useState<TwoFactorSetupResponse | null>(
    null,
  );
  const [isSetupDialogOpen, setIsSetupDialogOpen] = useState(false);

  const [recoveryCodes, setRecoveryCodes] = useState<string[] | null>(null);
  const [isRecoveryCodesOpen, setIsRecoveryCodesOpen] = useState(false);

  const [isRegenerateDialogOpen, setIsRegenerateDialogOpen] = useState(false);
  const [isDisableDialogOpen, setIsDisableDialogOpen] = useState(false);

  const secretClipboard = useCopyToClipboard({
    onCopy: () =>
      toast.success(t("two_factor.setup_dialog.copied_secret"), {
        position: "top-right",
      }),
  });

  const codesClipboard = useCopyToClipboard({
    onCopy: () =>
      toast.success(t("two_factor.recovery_dialog.copied_all"), {
        position: "top-right",
      }),
  });

  const confirmSchema = useMemo(
    () =>
      z.object({
        code: z
          .string()
          .regex(/^\d{6}$/, t("two_factor.setup_dialog.code_required")),
      }),
    [t],
  );

  const passwordConfirmSchema = useMemo(
    () =>
      z.object({
        current_password: z
          .string()
          .min(1, t("two_factor.disable_dialog.password_required")),
      }),
    [t],
  );

  const confirmForm = useForm<z.infer<typeof confirmSchema>>({
    resolver: zodResolver(confirmSchema),
    defaultValues: { code: "" },
  });

  const disableForm = useForm<z.infer<typeof passwordConfirmSchema>>({
    resolver: zodResolver(passwordConfirmSchema),
    defaultValues: { current_password: "" },
  });

  const regenerateForm = useForm<z.infer<typeof passwordConfirmSchema>>({
    resolver: zodResolver(passwordConfirmSchema),
    defaultValues: { current_password: "" },
  });

  const otpCode = useWatch({ control: confirmForm.control, name: "code" });

  const qrDataUri = useMemo(() => {
    if (!setupData?.qr_code_svg) return null;
    return `data:image/svg+xml;utf8,${encodeURIComponent(setupData.qr_code_svg)}`;
  }, [setupData]);

  const handleStartSetup = async () => {
    try {
      const res = await setupTwoFactor.mutateAsync();
      setSetupData(res);
      confirmForm.reset({ code: "" });
      setIsSetupDialogOpen(true);
    } catch {
      // toast handled in hook
    }
  };

  const handleConfirmSetup = async (values: z.infer<typeof confirmSchema>) => {
    if (confirmTwoFactor.isPending) return;
    try {
      const res = await confirmTwoFactor.mutateAsync({ code: values.code });
      setIsSetupDialogOpen(false);
      setSetupData(null);
      confirmForm.reset({ code: "" });
      setRecoveryCodes(res.recovery_codes);
      setIsRecoveryCodesOpen(true);
    } catch (error) {
      confirmForm.reset({ code: "" });
      confirmForm.setError("code", {
        message:
          extractFirstFieldError(error) || t("two_factor.messages.confirm_error"),
      });
    }
  };

  const handleDisableSubmit = async (
    values: z.infer<typeof passwordConfirmSchema>,
  ) => {
    try {
      await disableTwoFactor.mutateAsync({
        current_password: values.current_password,
      });
      setIsDisableDialogOpen(false);
      disableForm.reset({ current_password: "" });
    } catch (error) {
      disableForm.setError("current_password", {
        message:
          extractFirstFieldError(error) || t("two_factor.messages.disable_error"),
      });
    }
  };

  const handleRegenerateSubmit = async (
    values: z.infer<typeof passwordConfirmSchema>,
  ) => {
    try {
      const res = await regenerateRecoveryCodes.mutateAsync({
        current_password: values.current_password,
      });
      setIsRegenerateDialogOpen(false);
      regenerateForm.reset({ current_password: "" });
      setRecoveryCodes(res.recovery_codes);
      setIsRecoveryCodesOpen(true);
    } catch (error) {
      regenerateForm.setError("current_password", {
        message:
          extractFirstFieldError(error) ||
          t("two_factor.messages.regenerate_error"),
      });
    }
  };

  const handleDownloadRecoveryCodes = () => {
    if (!recoveryCodes?.length) return;
    const content = [
      "GraceOS - Two-Factor Authentication Recovery Codes",
      `Account: ${email}`,
      `Generated: ${new Date().toISOString()}`,
      "",
      ...recoveryCodes.map((code, idx) => `${idx + 1}. ${code}`),
      "",
      "Each recovery code can only be used once.",
    ].join("\n");

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "graceos-2fa-recovery-codes.txt";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2">
                {t("two_factor.profile.title")}
                {has2faEnabled ? (
                  <Badge
                    variant="default"
                    className="bg-emerald-600 hover:bg-emerald-600 text-white"
                  >
                    <CheckCircle2 className="mr-1 size-3" />
                    {t("two_factor.profile.status_enabled")}
                  </Badge>
                ) : (
                  <Badge variant="secondary">
                    {t("two_factor.profile.status_disabled")}
                  </Badge>
                )}
              </CardTitle>
              <CardDescription className="mt-1">
                {t("two_factor.profile.description")}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div
                className={`flex size-10 shrink-0 items-center justify-center rounded-full ${
                  has2faEnabled
                    ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {has2faEnabled ? (
                  <ShieldCheck className="size-5" />
                ) : (
                  <Smartphone className="size-4" />
                )}
              </div>
              <div>
                <p className="text-sm font-medium">
                  {has2faEnabled
                    ? t("two_factor.profile.enabled_hint")
                    : t("two_factor.profile.disabled_hint")}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {has2faEnabled ? (
                <>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      regenerateForm.reset({ current_password: "" });
                      regenerateForm.clearErrors();
                      setIsRegenerateDialogOpen(true);
                    }}
                  >
                    <RefreshCw className="mr-1.5 size-3.5" />
                    {t("two_factor.profile.regenerate_codes_button")}
                  </Button>
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={() => {
                      disableForm.reset({ current_password: "" });
                      disableForm.clearErrors();
                      setIsDisableDialogOpen(true);
                    }}
                  >
                    <ShieldOff className="mr-1.5 size-3.5" />
                    {t("two_factor.profile.disable_button")}
                  </Button>
                </>
              ) : (
                <Button
                  type="button"
                  size="sm"
                  onClick={handleStartSetup}
                  disabled={setupTwoFactor.isPending}
                >
                  {setupTwoFactor.isPending ? (
                    <Spinner className="mr-2 size-4" />
                  ) : (
                    <ShieldCheck className="mr-1.5 size-4" />
                  )}
                  {t("two_factor.profile.enable_button")}
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Setup + InputOTP Confirmation Dialog */}
      <Dialog
        open={isSetupDialogOpen}
        onOpenChange={(open) => {
          setIsSetupDialogOpen(open);
          if (!open) {
            confirmForm.reset({ code: "" });
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          <form onSubmit={confirmForm.handleSubmit(handleConfirmSetup)}>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <ShieldCheck className="size-5 text-primary" />
                {t("two_factor.setup_dialog.title")}
              </DialogTitle>
              <DialogDescription>
                {t("two_factor.setup_dialog.description")}
              </DialogDescription>
            </DialogHeader>

            <div className="flex flex-col gap-5 py-4">
              {qrDataUri && (
                <div className="flex justify-center">
                  <div className="rounded-xl border bg-white p-3 shadow-xs">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={qrDataUri}
                      alt="2FA QR Code"
                      width={192}
                      height={192}
                      className="size-48"
                    />
                  </div>
                </div>
              )}

              {setupData?.secret && (
                <div className="space-y-1.5">
                  <span className="block text-xs font-medium text-muted-foreground">
                    {t("two_factor.setup_dialog.manual_key_label")}
                  </span>
                  <div className="flex items-center justify-between gap-2 rounded-lg border bg-muted/50 px-3 py-2">
                    <code className="text-xs font-mono font-semibold break-all select-all">
                      {setupData.secret}
                    </code>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-7 shrink-0"
                      onClick={() =>
                        secretClipboard.copyToClipboard(setupData.secret)
                      }
                      title={t("two_factor.setup_dialog.copy_secret")}
                    >
                      {secretClipboard.isCopied ? (
                        <Check className="size-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="size-3.5" />
                      )}
                    </Button>
                  </div>
                </div>
              )}

              <FieldGroup>
                <Controller
                  control={confirmForm.control}
                  name="code"
                  render={({ field, fieldState }) => (
                    <Field
                      data-invalid={fieldState.invalid}
                      className="space-y-2.5"
                    >
                      <FieldLabel
                        htmlFor="confirm-2fa-code"
                        className="block text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground"
                      >
                        {t("two_factor.setup_dialog.code_label")}
                      </FieldLabel>
                      <div className="flex justify-center">
                        <InputOTP
                          id="confirm-2fa-code"
                          maxLength={6}
                          pattern={REGEXP_ONLY_DIGITS}
                          value={field.value}
                          onChange={field.onChange}
                          onComplete={(code) => handleConfirmSetup({ code })}
                          disabled={confirmTwoFactor.isPending}
                          autoFocus
                          aria-invalid={fieldState.invalid}
                          containerClassName="gap-2"
                        >
                          <InputOTPGroup>
                            <InputOTPSlot
                              index={0}
                              className="h-11 w-10 text-base font-bold"
                            />
                            <InputOTPSlot
                              index={1}
                              className="h-11 w-10 text-base font-bold"
                            />
                            <InputOTPSlot
                              index={2}
                              className="h-11 w-10 text-base font-bold"
                            />
                          </InputOTPGroup>
                          <InputOTPSeparator />
                          <InputOTPGroup>
                            <InputOTPSlot
                              index={3}
                              className="h-11 w-10 text-base font-bold"
                            />
                            <InputOTPSlot
                              index={4}
                              className="h-11 w-10 text-base font-bold"
                            />
                            <InputOTPSlot
                              index={5}
                              className="h-11 w-10 text-base font-bold"
                            />
                          </InputOTPGroup>
                        </InputOTP>
                      </div>
                      {fieldState.invalid && (
                        <FieldError
                          errors={[fieldState.error]}
                          className="text-center text-xs"
                        />
                      )}
                    </Field>
                  )}
                />
              </FieldGroup>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsSetupDialogOpen(false)}
                disabled={confirmTwoFactor.isPending}
              >
                {t("two_factor.setup_dialog.cancel")}
              </Button>
              <Button
                type="submit"
                disabled={confirmTwoFactor.isPending || otpCode?.length !== 6}
              >
                {confirmTwoFactor.isPending && (
                  <Spinner className="mr-2 size-4" />
                )}
                {confirmTwoFactor.isPending
                  ? t("two_factor.setup_dialog.confirming")
                  : t("two_factor.setup_dialog.confirm_button")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Recovery Codes Display Dialog */}
      <Dialog
        open={isRecoveryCodesOpen}
        onOpenChange={(open) => {
          setIsRecoveryCodesOpen(open);
          if (!open) {
            setRecoveryCodes(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <KeyRound className="size-5 text-primary" />
              {t("two_factor.recovery_dialog.title")}
            </DialogTitle>
            <DialogDescription>
              {t("two_factor.recovery_dialog.description")}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <Alert>
              <AlertTriangle className="size-4" />
              <AlertDescription className="text-xs">
                {t("two_factor.recovery_dialog.warning")}
              </AlertDescription>
            </Alert>

            {recoveryCodes && (
              <div className="grid grid-cols-1 gap-2 rounded-xl border bg-muted/40 p-4 sm:grid-cols-2">
                {recoveryCodes.map((code) => (
                  <div
                    key={code}
                    className="rounded-md border border-border/60 bg-background px-3 py-2 text-center font-mono text-xs font-semibold tracking-wider select-all"
                  >
                    {code}
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="flex-1"
                onClick={() =>
                  recoveryCodes &&
                  codesClipboard.copyToClipboard(recoveryCodes.join("\n"))
                }
              >
                {codesClipboard.isCopied ? (
                  <Check className="mr-1.5 size-4 text-emerald-600" />
                ) : (
                  <Copy className="mr-1.5 size-4" />
                )}
                {t("two_factor.recovery_dialog.copy_all")}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="flex-1"
                onClick={handleDownloadRecoveryCodes}
              >
                <Download className="mr-1.5 size-4" />
                {t("two_factor.recovery_dialog.download")}
              </Button>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              onClick={() => {
                setIsRecoveryCodesOpen(false);
                setRecoveryCodes(null);
              }}
            >
              {t("two_factor.recovery_dialog.done")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Regenerate Recovery Codes Dialog */}
      <Dialog
        open={isRegenerateDialogOpen}
        onOpenChange={(open) => {
          setIsRegenerateDialogOpen(open);
          if (!open) regenerateForm.reset({ current_password: "" });
        }}
      >
        <DialogContent className="sm:max-w-md">
          <form onSubmit={regenerateForm.handleSubmit(handleRegenerateSubmit)}>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <RefreshCw className="size-5 text-primary" />
                {t("two_factor.recovery_dialog.regenerate_title")}
              </DialogTitle>
              <DialogDescription>
                {t("two_factor.recovery_dialog.regenerate_description")}
              </DialogDescription>
            </DialogHeader>

            <div className="py-4">
              <FieldGroup>
                <PasswordField
                  control={regenerateForm.control}
                  name="current_password"
                  label={t("two_factor.disable_dialog.password_label")}
                  placeholder={t(
                    "two_factor.disable_dialog.password_placeholder",
                  )}
                />
              </FieldGroup>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsRegenerateDialogOpen(false)}
                disabled={regenerateRecoveryCodes.isPending}
              >
                {t("two_factor.disable_dialog.cancel")}
              </Button>
              <Button
                type="submit"
                disabled={regenerateRecoveryCodes.isPending}
              >
                {regenerateRecoveryCodes.isPending && (
                  <Spinner className="mr-2 size-4" />
                )}
                {regenerateRecoveryCodes.isPending
                  ? t("two_factor.recovery_dialog.regenerating")
                  : t("two_factor.recovery_dialog.regenerate_confirm")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Disable 2FA Dialog */}
      <Dialog
        open={isDisableDialogOpen}
        onOpenChange={(open) => {
          setIsDisableDialogOpen(open);
          if (!open) disableForm.reset({ current_password: "" });
        }}
      >
        <DialogContent className="sm:max-w-md">
          <form onSubmit={disableForm.handleSubmit(handleDisableSubmit)}>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-destructive">
                <ShieldAlert className="size-5" />
                {t("two_factor.disable_dialog.title")}
              </DialogTitle>
              <DialogDescription>
                {t("two_factor.disable_dialog.description")}
              </DialogDescription>
            </DialogHeader>

            <div className="py-4">
              <FieldGroup>
                <PasswordField
                  control={disableForm.control}
                  name="current_password"
                  label={t("two_factor.disable_dialog.password_label")}
                  placeholder={t(
                    "two_factor.disable_dialog.password_placeholder",
                  )}
                />
              </FieldGroup>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsDisableDialogOpen(false)}
                disabled={disableTwoFactor.isPending}
              >
                {t("two_factor.disable_dialog.cancel")}
              </Button>
              <Button
                type="submit"
                variant="destructive"
                disabled={disableTwoFactor.isPending}
              >
                {disableTwoFactor.isPending && (
                  <Spinner className="mr-2 size-4" />
                )}
                {disableTwoFactor.isPending
                  ? t("two_factor.disable_dialog.disabling")
                  : t("two_factor.disable_dialog.confirm_button")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

