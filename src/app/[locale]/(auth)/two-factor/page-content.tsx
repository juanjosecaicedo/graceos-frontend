"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { signIn, useSession } from "next-auth/react";
import { useQueryClient } from "@tanstack/react-query";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import { z } from "zod";
import { toast } from "@/lib/toast";
import {
  ArrowLeft,
  Clock,
  KeyRound,
  Loader2,
  Mail,
  ShieldCheck,
  Smartphone,
} from "lucide-react";

import AuthLayout from "@/components/auth/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { useTranslation } from "@/context/i18n-context";
import { useAuth } from "@/context/auth-context";
import { authApi } from "@/lib/api/auth";
import { authKeys } from "@/lib/cache/auth-keys";
import { getDeviceName } from "@/lib/utils";
import {
  clearTwoFactorChallenge,
  getChallengeRemainingSeconds,
  getTwoFactorChallengeServerSnapshot,
  getTwoFactorChallengeSnapshot,
  subscribeTwoFactorChallenge,
} from "@/lib/two-factor-challenge-storage";

function formatRemainingSeconds(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function TwoFactorChallengeContent() {
  const { locale, t } = useTranslation();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, isLoading: isAuthLoading } = useAuth();
  const { status } = useSession();

  const challenge = useSyncExternalStore(
    subscribeTwoFactorChallenge,
    getTwoFactorChallengeSnapshot,
    getTwoFactorChallengeServerSnapshot,
  );
  const [isCompleted, setIsCompleted] = useState(false);
  const [useRecoveryMode, setUseRecoveryMode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(300);

  const isAlreadyAuthenticated =
    status === "authenticated" || (!isAuthLoading && Boolean(user));

  useEffect(() => {
    if (challenge === null && !isCompleted && !isAlreadyAuthenticated) {
      router.replace(`/${locale}/login`);
    }
  }, [challenge, isCompleted, isAlreadyAuthenticated, locale, router]);

  useEffect(() => {
    if (!challenge) return;

    const tick = () => {
      const secs = getChallengeRemainingSeconds(challenge);
      if (secs <= 0) {
        clearTwoFactorChallenge();
        toast.error(t("two_factor.challenge.expired_message"), {
          position: "top-right",
        });
        router.replace(`/${locale}/login`);
        return;
      }
      setRemainingSeconds(secs);
    };

    const initialTimer = setTimeout(tick, 0);
    const interval = setInterval(tick, 1000);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, [challenge, locale, router, t]);

  useEffect(() => {
    if (isAlreadyAuthenticated) {
      const target = challenge?.callback_url || `/${locale}/dashboard`;
      clearTwoFactorChallenge();
      if (user?.request_new_password) {
        router.replace(`/${locale}/change-password`);
      } else {
        router.replace(target);
      }
    }
  }, [isAlreadyAuthenticated, user, challenge, locale, router]);

  const totpSchema = useMemo(
    () =>
      z.object({
        code: z
          .string()
          .regex(/^\d{6}$/, t("two_factor.challenge.code_required")),
      }),
    [t],
  );

  const recoverySchema = useMemo(
    () =>
      z.object({
        recovery_code: z
          .string()
          .trim()
          .min(6, t("two_factor.challenge.recovery_required")),
      }),
    [t],
  );

  const totpForm = useForm<z.infer<typeof totpSchema>>({
    resolver: zodResolver(totpSchema),
    defaultValues: { code: "" },
  });

  const recoveryForm = useForm<z.infer<typeof recoverySchema>>({
    resolver: zodResolver(recoverySchema),
    defaultValues: { recovery_code: "" },
  });

  const codeValue = useWatch({ control: totpForm.control, name: "code" });
  const recoveryValue = useWatch({
    control: recoveryForm.control,
    name: "recovery_code",
  });

  const completeVerification = useCallback(
    async (payload: { code?: string; recovery_code?: string }) => {
      if (!challenge || isSubmitting) return;
      setIsSubmitting(true);

      try {
        const result = await signIn("two-factor", {
          challenge_token: challenge.challenge_token,
          ...(payload.code ? { code: payload.code } : {}),
          ...(payload.recovery_code
            ? { recovery_code: payload.recovery_code }
            : {}),
          device_name: getDeviceName(),
          redirect: false,
        });

        if (!result?.ok || result.error) {
          const rawError = result?.error ?? "";

          if (rawError.startsWith("2FA_CHALLENGE_EXPIRED:")) {
            const msg =
              rawError.slice("2FA_CHALLENGE_EXPIRED:".length) ||
              t("two_factor.challenge.expired_message");
            clearTwoFactorChallenge();
            toast.error(msg, { position: "top-right" });
            router.replace(`/${locale}/login`);
            return;
          }

          const message =
            rawError && rawError !== "CredentialsSignin"
              ? rawError
              : t("two_factor.challenge.invalid_code");

          if (payload.code) {
            totpForm.reset({ code: "" });
            totpForm.setError("code", { message });
          } else {
            recoveryForm.setError("recovery_code", { message });
          }
          return;
        }

        setIsCompleted(true);
        const destination = challenge.callback_url || `/${locale}/dashboard`;
        clearTwoFactorChallenge();

        try {
          const meData = await authApi.me();
          queryClient.setQueryData(authKeys.me(), meData);
          if (meData?.user?.request_new_password) {
            router.replace(`/${locale}/change-password`);
            return;
          }
        } catch {
          await queryClient.invalidateQueries({ queryKey: authKeys.me() });
        }

        router.replace(destination);
      } catch {
        toast.error(t("common.error"), {
          description: t("login.connection_error"),
          position: "top-right",
        });
      } finally {
        setIsSubmitting(false);
      }
    },
    [challenge, isSubmitting, locale, queryClient, recoveryForm, router, t, totpForm],
  );

  const handleCancel = () => {
    clearTwoFactorChallenge();
    router.replace(`/${locale}/login`);
  };

  const toggleMode = () => {
    totpForm.reset({ code: "" });
    totpForm.clearErrors();
    recoveryForm.reset({ recovery_code: "" });
    recoveryForm.clearErrors();
    setUseRecoveryMode((prev) => !prev);
  };

  if (!challenge) {
    return (
      <div className="flex flex-col items-center justify-center py-12 gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/20">
          {useRecoveryMode ? (
            <KeyRound className="h-6 w-6" />
          ) : (
            <ShieldCheck className="h-6 w-6" />
          )}
        </div>
      </div>

      {/* User & Countdown Badge */}
      <div className="flex items-center justify-between gap-2 rounded-xl border border-border/60 bg-muted/40 p-3 text-xs text-muted-foreground">
        <div className="flex items-center gap-2 min-w-0">
          <Mail className="h-4 w-4 shrink-0 text-primary" />
          <span className="truncate">
            {t("two_factor.challenge.verifying_for")}{" "}
            <strong className="font-semibold text-foreground">
              {challenge.email}
            </strong>
          </span>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 font-mono font-medium text-foreground">
          <Clock className="h-3.5 w-3.5 text-muted-foreground" />
          {formatRemainingSeconds(remainingSeconds)}
        </span>
      </div>

      {!useRecoveryMode ? (
        <form
          onSubmit={totpForm.handleSubmit((values) =>
            completeVerification({ code: values.code }),
          )}
          className="space-y-6"
        >
          <FieldGroup>
            <Controller
              control={totpForm.control}
              name="code"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className="space-y-3">
                  <FieldLabel
                    htmlFor={field.name}
                    className="block text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground"
                  >
                    {t("two_factor.challenge.code_label")}
                  </FieldLabel>
                  <div className="flex justify-center py-2">
                    <InputOTP
                      id={field.name}
                      maxLength={6}
                      pattern={REGEXP_ONLY_DIGITS}
                      value={field.value}
                      onChange={field.onChange}
                      onComplete={(val) => completeVerification({ code: val })}
                      disabled={isSubmitting}
                      autoFocus
                      aria-invalid={fieldState.invalid}
                      containerClassName="gap-2"
                    >
                      <InputOTPGroup>
                        <InputOTPSlot
                          index={0}
                          className="h-12 w-10 sm:w-11 text-lg font-bold"
                        />
                        <InputOTPSlot
                          index={1}
                          className="h-12 w-10 sm:w-11 text-lg font-bold"
                        />
                        <InputOTPSlot
                          index={2}
                          className="h-12 w-10 sm:w-11 text-lg font-bold"
                        />
                      </InputOTPGroup>
                      <InputOTPSeparator />
                      <InputOTPGroup>
                        <InputOTPSlot
                          index={3}
                          className="h-12 w-10 sm:w-11 text-lg font-bold"
                        />
                        <InputOTPSlot
                          index={4}
                          className="h-12 w-10 sm:w-11 text-lg font-bold"
                        />
                        <InputOTPSlot
                          index={5}
                          className="h-12 w-10 sm:w-11 text-lg font-bold"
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

          <Button
            className="h-11 w-full text-sm font-semibold shadow-md transition-all hover:opacity-95"
            type="submit"
            disabled={isSubmitting || codeValue?.length !== 6}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {t("two_factor.challenge.verifying")}
              </>
            ) : (
              <span className="inline-flex items-center gap-2">
                {t("two_factor.challenge.submit_button")}
                <ShieldCheck className="h-4 w-4" />
              </span>
            )}
          </Button>
        </form>
      ) : (
        <form
          onSubmit={recoveryForm.handleSubmit((values) =>
            completeVerification({ recovery_code: values.recovery_code }),
          )}
          className="space-y-6"
        >
          <p className="text-center text-xs text-muted-foreground">
            {t("two_factor.challenge.recovery_description")}
          </p>
          <FieldGroup>
            <Controller
              control={recoveryForm.control}
              name="recovery_code"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>
                    {t("two_factor.challenge.recovery_label")}
                  </FieldLabel>
                  <Input
                    {...field}
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    placeholder={t("two_factor.challenge.recovery_placeholder")}
                    className="font-mono text-center tracking-wider"
                    autoComplete="off"
                    autoFocus
                    disabled={isSubmitting}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </FieldGroup>

          <Button
            className="h-11 w-full text-sm font-semibold shadow-md transition-all hover:opacity-95"
            type="submit"
            disabled={isSubmitting || !recoveryValue?.trim()}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {t("two_factor.challenge.verifying")}
              </>
            ) : (
              <span className="inline-flex items-center gap-2">
                {t("two_factor.challenge.submit_button")}
                <KeyRound className="h-4 w-4" />
              </span>
            )}
          </Button>
        </form>
      )}

      <div className="flex flex-col items-center justify-center gap-2.5 pt-2 text-center">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={toggleMode}
          disabled={isSubmitting}
          className="h-auto p-0 text-xs font-medium text-primary hover:underline"
        >
          {useRecoveryMode ? (
            <span className="inline-flex items-center gap-1.5">
              <Smartphone className="h-3.5 w-3.5" />
              {t("two_factor.challenge.use_authenticator_code")}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5">
              <KeyRound className="h-3.5 w-3.5" />
              {t("two_factor.challenge.use_recovery_code")}
            </span>
          )}
        </Button>

        <Link
          href={`/${locale}/login`}
          onClick={handleCancel}
          className="inline-flex items-center gap-1.5 pt-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {t("two_factor.challenge.back_to_login")}
        </Link>
      </div>
    </div>
  );
}

export default function TwoFactorChallengePage() {
  return (
    <AuthLayout
      title="two_factor.challenge.title"
      description="two_factor.challenge.description"
    >
      <Suspense
        fallback={
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        }
      >
        <TwoFactorChallengeContent />
      </Suspense>
    </AuthLayout>
  );
}
