"use client"

import { useState, useMemo } from "react"
import { useRouter } from "next/navigation"
import { useTranslation } from "@/context/i18n-context"
import AuthLayout from "@/components/auth/layout"
import { z } from "zod"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"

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
        toast.success('Ok!', {
          description: t('change_password.success_message'),
          position: "top-right",
        });
        form.reset()
        router.push(`/${locale}/dashboard`)
      }
    } catch {
      toast.error('Error!', {
        description: t('forgot_password.error_connection'),
        position: "top-right",
      });
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AuthLayout title="change_password.title">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 w-full max-w-xs">
          <FormField
            control={form.control}
            name="currentPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("change_password.current_password_label")}</FormLabel>
                <FormControl>
                  <Input type="password" {...field} autoComplete="current-password" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="newPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("change_password.new_password_label")}</FormLabel>
                <FormControl>
                  <Input type="password" {...field} autoComplete="new-password" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="confirmPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("change_password.confirm_password_label")}</FormLabel>
                <FormControl>
                  <Input type="password" {...field} autoComplete="new-password" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {t("change_password.changing")}
              </>
            ) : (
              t("change_password.submit_button")
            )}
          </Button>
        </form>
      </Form>
    </AuthLayout>
  )
}