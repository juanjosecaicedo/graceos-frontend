"use client"

import AuthLayout from "@/components/auth/layout"
import { z } from "zod"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { SaveIcon, Loader2, Mail, ArrowLeft, LockKeyhole } from "lucide-react"
import PasswordField from "@/components/forms/PasswordField"
import { useEffect, useMemo, useState } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { toast } from "sonner"
import { useTranslation } from "@/context/i18n-context"
import Link from "next/link"

export default function ResetPasswordPage() {
  const { t, locale } = useTranslation()
  const [isLoading, setIsLoading] = useState(false)

  const searchParams = useSearchParams()
  const router = useRouter()
  const email = searchParams.get('email') || ''
  const token = searchParams.get('token') || ''

  useEffect(() => {
    if (!email || !token) {
      router.replace(`/${locale}/forgot-password`)
    }
  }, [email, token, locale, router])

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
    setIsLoading(true)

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
      })

      const result = await response.json()

      if (response.ok) {
        toast.success(result.message || t('reset_password.success_message'), {
          position: "top-right",
        })
        setTimeout(() => {
          router.push(`/${locale}/login`)
        }, 1000)
      } else {
        toast.error(result.message || result.email || t('reset_password.error_changing'), {
          position: "top-right",
        })
      }
    } catch (error) {
      console.error('Error:', error)
      toast.error(t('forgot_password.error_connection'), {
        position: "top-right",
      })
    } finally {
      setIsLoading(false)
    }
  }

  if (!email || !token) {
    return null
  }

  return (
    <AuthLayout title="reset_password.title" description="reset_password.description">
      <div className="space-y-6">
        <div className="flex items-center justify-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/20">
            <LockKeyhole className="h-6 w-6" />
          </div>
        </div>

        {/* Target email badge */}
        <div className="flex items-center gap-2.5 rounded-xl border border-border/60 bg-muted/40 p-3 text-xs text-muted-foreground">
          <Mail className="h-4 w-4 shrink-0 text-primary" />
          <span>
            {t('reset_password.resetting_for')}{' '}
            <strong className="font-semibold text-foreground">{email}</strong>
          </span>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-4'>
            <PasswordField
              control={form.control}
              name='password'
              label={t('reset_password.new_password_label')}
              placeholder={t('login.password_placeholder')}
              autoComplete="new-password"
            />
            <PasswordField
              control={form.control}
              name='passwordConfirm'
              label={t('reset_password.confirm_password_label')}
              placeholder={t('login.password_placeholder')}
              autoComplete="new-password"
            />
            <FormField
              control={form.control}
              name='logoutOtherSessions'
              render={({ field }) => (
                <FormItem className="flex flex-row items-center gap-2 space-y-0 pt-1">
                  <FormControl>
                    <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                  <FormLabel className="text-xs font-normal text-muted-foreground cursor-pointer">
                    {t('reset_password.logout_other_sessions_label')}
                  </FormLabel>
                </FormItem>
              )}
            />

            <Button className="h-11 w-full text-sm font-semibold shadow-md transition-all hover:opacity-95" type='submit' disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t('reset_password.saving')}
                </>
              ) : (
                <span className="inline-flex items-center gap-2">
                  {t('reset_password.save_button')}
                  <SaveIcon className='h-4 w-4' />
                </span>
              )}
            </Button>

            <div className="pt-2 text-center">
              <Link
                href={`/${locale}/login`}
                className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                {t('auth_common.back_to_login')}
              </Link>
            </div>
          </form>
        </Form>
      </div>
    </AuthLayout>
  )
}

