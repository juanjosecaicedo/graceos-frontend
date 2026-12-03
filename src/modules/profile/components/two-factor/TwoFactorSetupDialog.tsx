"use client";

import { useMemo } from "react";
import { Controller, type UseFormReturn, useWatch } from "react-hook-form";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import { Check, Copy, ShieldCheck } from "lucide-react";
import { toast } from "@/lib/toast";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from "@/components/ui/input-otp";
import { Spinner } from "@/components/ui/spinner";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import { useTranslation } from "@/context/i18n-context";
import type { TwoFactorSetupResponse } from "@/types/profile";
import type { ConfirmFormValues } from "./twoFactorSchemas";

interface Props {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  setupData: TwoFactorSetupResponse | null;
  form: UseFormReturn<ConfirmFormValues>;
  isConfirming: boolean;
  onConfirm: (values: ConfirmFormValues) => void;
}

export function TwoFactorSetupDialog({ isOpen, onOpenChange, setupData, form, isConfirming, onConfirm }: Props) {
  const { t } = useTranslation();
  const secretClipboard = useCopyToClipboard({ onCopy: () => toast.success(t("two_factor.setup_dialog.copied_secret"), { position: "top-right" }) });
  const otpCode = useWatch({ control: form.control, name: "code" });
  const qrDataUri = useMemo(() => setupData?.qr_code_svg ? `data:image/svg+xml;utf8,${encodeURIComponent(setupData.qr_code_svg)}` : null, [setupData]);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { onOpenChange(open); if (!open) form.reset({ code: "" }); }}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={form.handleSubmit(onConfirm)}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><ShieldCheck className="size-5 text-primary" />{t("two_factor.setup_dialog.title")}</DialogTitle>
            <DialogDescription>{t("two_factor.setup_dialog.description")}</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-4 py-3">
            {qrDataUri && (
              <div className="flex justify-center"><div className="rounded-xl border bg-white p-3 shadow-xs">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={qrDataUri} alt="2FA QR Code" width={170} height={170} className="size-42" />
              </div></div>
            )}
            {setupData?.secret && (
              <div className="space-y-1.5">
                <span className="block text-xs font-medium text-muted-foreground">{t("two_factor.setup_dialog.manual_key_label")}</span>
                <div className="flex items-center justify-between gap-2 rounded-lg border bg-muted/50 px-3 py-1.5">
                  <code className="text-xs font-mono font-semibold break-all select-all">{setupData.secret}</code>
                  <Button type="button" variant="ghost" size="icon" className="size-7 shrink-0" onClick={() => secretClipboard.copyToClipboard(setupData.secret)} title={t("two_factor.setup_dialog.copy_secret")}>
                    {secretClipboard.isCopied ? <Check className="size-3.5 text-emerald-600" /> : <Copy className="size-3.5" />}
                  </Button>
                </div>
              </div>
            )}
            <FieldGroup>
              <Controller control={form.control} name="code" render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className="space-y-2">
                  <FieldLabel htmlFor="confirm-2fa-code" className="block text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t("two_factor.setup_dialog.code_label")}</FieldLabel>
                  <div className="flex justify-center">
                    <InputOTP id="confirm-2fa-code" maxLength={6} pattern={REGEXP_ONLY_DIGITS} value={field.value} onChange={field.onChange} onComplete={(code) => onConfirm({ code })} disabled={isConfirming} autoFocus aria-invalid={fieldState.invalid} containerClassName="gap-2">
                      <InputOTPGroup><InputOTPSlot index={0} className="h-10 w-9 text-base font-bold" /><InputOTPSlot index={1} className="h-10 w-9 text-base font-bold" /><InputOTPSlot index={2} className="h-10 w-9 text-base font-bold" /></InputOTPGroup>
                      <InputOTPSeparator />
                      <InputOTPGroup><InputOTPSlot index={3} className="h-10 w-9 text-base font-bold" /><InputOTPSlot index={4} className="h-10 w-9 text-base font-bold" /><InputOTPSlot index={5} className="h-10 w-9 text-base font-bold" /></InputOTPGroup>
                    </InputOTP>
                  </div>
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} className="text-center text-xs" />}
                </Field>
              )} />
            </FieldGroup>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isConfirming}>{t("two_factor.setup_dialog.cancel")}</Button>
            <Button type="submit" disabled={isConfirming || otpCode?.length !== 6}>
              {isConfirming && <Spinner className="mr-2 size-4" />}
              {isConfirming ? t("two_factor.setup_dialog.confirming") : t("two_factor.setup_dialog.confirm_button")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
