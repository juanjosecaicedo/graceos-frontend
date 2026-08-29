"use client"

import { useState, useMemo } from "react"
import { useRouter } from "next/navigation"
import { useTranslation } from "@/context/i18n-context"
import AuthLayout from "@/components/auth/layout"
import { z } from "zod"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Form } from "@/components/ui/form"
import { Button } from "@/components/ui/button"
import { Loader2, KeyRound, ArrowLeft, CheckCircle2 } from "lucide-react"
import { toast } from "sonner"
import PasswordField from "@/components/forms/PasswordField"
import Link from "next/link"

export default function ChangePasswordPage() {
  const { t, locale } = useTranslation()
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)

  const FormSchema = useMemo(() => z.object({
    currentPassword: z.string().min(1, t('change_password.current_password_required')),
    newPassword: z.string().min(6, t('change_password.new_password_min')),
    confirmPassword: z.string().min(1, t('change_password.confirm_password_required'))
  }).refine((data) => data.newPassword === data.confirmPassword, {
    message: t('change_password.passwords_dont_match'),
    path: ["confirmPassword"],
  }), [t])

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: ""
    }
  })

  const onSubmit = async (data: z.infer<typeof FormSchema>) => {
    setIsLoading(true)
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      })
      const result = await res.json()
      if (!res.ok) {
        toast.error(result.error || t('change_password.error_changing'))
      } else {
        toast.success(t('change_password.success_message'), {
          position: "top-right",
        })
        form.reset()
        router.push(`/${locale}/dashboard`)
      }
    } catch {
      toast.error(t('forgot_password.error_connection'), {
        position: "top-right",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AuthLayout title="change_password.title">
      <div className="space-y-6">
        <div className="flex items-center justify-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/20">
            <KeyRound className="h-6 w-6" />
          </div>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <PasswordField
              control={form.control}
              name="currentPassword"
              label={t("change_password.current_password_label")}
              placeholder={t("login.password_placeholder")}
              autoComplete="current-password"
            />
            <PasswordField
              control={form.control}
              name="newPassword"
              label={t("change_password.new_password_label")}
              placeholder={t("login.password_placeholder")}
              autoComplete="new-password"
            />
            <PasswordField
              control={form.control}
              name="confirmPassword"
              label={t("change_password.confirm_password_label")}
              placeholder={t("login.password_placeholder")}
              autoComplete="new-password"
            />

            <Button
              type="submit"
              className="h-11 w-full text-sm font-semibold shadow-md transition-all hover:opacity-95"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t("change_password.changing")}
                </>
              ) : (
                <span className="inline-flex items-center gap-2">
                  {t("change_password.submit_button")}
                  <CheckCircle2 className="h-4 w-4" />
                </span>
              )}
            </Button>

            <div className="pt-2 text-center">
              <Link
                href={`/${locale}/dashboard`}
                className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                {t("sidebar.items.dashboard")}
              </Link>
            </div>
          </form>
        </Form>
      </div>
    </AuthLayout>
  )
}