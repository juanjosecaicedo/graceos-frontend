"use client"

import AuthLayout from "@/components/auth/layout";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { SaveIcon, Loader2 } from "lucide-react";
import PasswordField from "@/components/forms/PasswordField";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { useTranslation } from "@/context/i18n-context"

export default function ResetPasswordPage() {
  const { t, locale } = useTranslation();
  const [isLoading, setIsLoading] = useState(false);

  const searchParams = useSearchParams();
  const router = useRouter();
  const email = searchParams.get('email') || '';
  const token = searchParams.get('token') || '';

  useEffect(() => {
    if (!email || !token) {
      router.replace(`/${locale}/forgot-password`);
    }
  }, [email, token, locale, router]);

  const FormSchema = useMemo(() => z.object({
    password: z.string().min(6, t('reset_password.password_min')),
    passwordConfirm: z.string().min(6, t('reset_password.confirm_password_min')),
    logoutOtherSessions: z.boolean()
  }).refine((data) => data.password === data.passwordConfirm, {
    message: t('reset_password.passwords_dont_match'),
    path: ['passwordConfirm']
  }), [t])

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      password: '',
      passwordConfirm: '',
      logoutOtherSessions: true
    }
  })

  const onSubmit = async (data: z.infer<typeof FormSchema>) => {
    setIsLoading(true);

    try {
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          token,
          email,
          password: data.password,
          password_confirmation: data.passwordConfirm,
          logout_other_sessions: data.logoutOtherSessions
        }),
      });

      const result = await response.json();

      if (response.ok) {
        toast.success('Ok!', {
          description: result.message || t('reset_password.success_message'),
          position: "top-right",
        });
        setTimeout(() => {
          router.push(`/${locale}/login`);
        }, 1000);
      } else {
        toast.error('Error!', {
          description: result.message || result.email || t('reset_password.error_changing'),
          position: "top-right",
        });
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error('Error!', {
        description: t('forgot_password.error_connection'),
        position: "top-right",
      });
    } finally {
      setIsLoading(false);
    }
  }

  if (!email || !token) {
    return null;
  }

  return (
    <AuthLayout title="reset_password.title" description="reset_password.description">
      <div className="w-full space-y-6">
        <p className="text-sm text-muted-foreground">
          {t('reset_password.resetting_for')} <strong className="text-foreground">{email}</strong>
        </p>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className='w-full space-y-6'>
            <PasswordField
              control={form.control}
              name='password'
              label={t('reset_password.new_password_label')}
              autoComplete="new-password"
            />
            <PasswordField
              control={form.control}
              name='passwordConfirm'
              label={t('reset_password.confirm_password_label')}
              autoComplete="new-password"
            />
            <FormField
              control={form.control}
              name='logoutOtherSessions'
              render={({ field }) => (
                <FormItem className="flex flex-row items-center space-x-2 space-y-0">
                  <FormControl>
                    <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                  <FormLabel className="font-normal">{t('reset_password.logout_other_sessions_label')}</FormLabel>
                </FormItem>
              )}
            />
            <Button className="w-full" type='submit' disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t('reset_password.saving')}
                </>
              ) : (
                <>
                  <span>{t('reset_password.save_button')}</span>
                  <SaveIcon className='ml-1 h-4 w-4' />
                </>
              )}
            </Button>
            <Button
              type="button"
              variant="link"
              className="w-full"
              onClick={() => router.push(`/${locale}/forgot-password`)}
            >
              {t('reset_password.resend_code')}
            </Button>
          </form>
        </Form>
      </div>
    </AuthLayout>
  )
}
