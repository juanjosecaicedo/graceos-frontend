"use client";

import { useState } from "react";
import { Control, Controller } from "react-hook-form";
import { CheckCircle2, XCircle } from "lucide-react";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { useTranslation } from "@/context/i18n-context";
import { kidsCheckinApi } from "../../api-client/kids-checkin";
import { KidCheckoutFormValues } from "../../validations/checkout";

const CODE_PATTERN = "^[2-9A-HJ-NP-Za-hj-np-z]*$";

/** The code on the guardian's label; checked as soon as the 4th character is typed. */
export function CheckoutCodeField({ control, checkinId }: { control: Control<KidCheckoutFormValues>; checkinId: string }) {
  const { t } = useTranslation();
  const [matches, setMatches] = useState<boolean | null>(null);

  const verify = async (code: string) => {
    setMatches(null);
    if (code.length !== 4) return;
    const res = await kidsCheckinApi.verifyCode(checkinId, code).catch(() => null);
    setMatches(res?.data.matches ?? null);
  };

  return (
    <Controller
      control={control}
      name="code"
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor="pickup-code">{t("kids_checkin.checkout.code")}</FieldLabel>
          <div className="flex items-center gap-3">
            <InputOTP
              id="pickup-code" maxLength={4} pattern={CODE_PATTERN} value={field.value ?? ""}
              onChange={(value) => { const code = value.toUpperCase(); field.onChange(code); verify(code); }}
            >
              <InputOTPGroup>
                {[0, 1, 2, 3].map((i) => <InputOTPSlot key={i} index={i} className="h-12 w-12 text-xl uppercase" />)}
              </InputOTPGroup>
            </InputOTP>
            {matches === true && <CheckCircle2 className="h-6 w-6 text-primary" aria-label={t("kids_checkin.checkout.code_ok")} />}
            {matches === false && <XCircle className="h-6 w-6 text-destructive" aria-label={t("kids_checkin.checkout.code_wrong")} />}
          </div>
          {matches === false && <p className="text-sm text-destructive">{t("kids_checkin.checkout.code_wrong")}</p>}
          {fieldState.error && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
}
