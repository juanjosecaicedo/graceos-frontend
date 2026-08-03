"use client"

import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { SettingApi } from "@/lib/setting-api"
import { useToast } from "@/hooks/use-toast"
import { useEffect, useState } from "react"
import { EyeIcon, EyeOffIcon } from "lucide-react"
import { useTranslation } from "@/context/i18n-context"
import { getSmtpSchema, SMTP_DEFAULT_VALUES, SMTP_SETTINGS_KEYS, SmtpFormValues } from "../../validations"

export default function SmtpForm() {
  const { t } = useTranslation()
  const { toast } = useToast()
  const [showPassword, setShowPassword] = useState(false)

  const form = useForm<SmtpFormValues>({
    resolver: zodResolver(getSmtpSchema(t)),
    defaultValues: SMTP_DEFAULT_VALUES,
  })

  const onSubmit = async (data: SmtpFormValues) => {
    try {
      const result = await SettingApi.setMultiple(data)
      if (result.success) {
        toast({
          title: t("settings.messages.save_success"),
          description: t("settings.messages.smtp_save_success"),
        })
      } else {
        throw new Error('Failed to save')
      }
    } catch (e) {
      toast({
        title: "Error",
        description: e instanceof Error ? e.message : t("settings.messages.save_error"),
        variant: "destructive"
      })
    }
  }

  const loadConfig = async () => {
    const smtpConfig = await SettingApi.getMultiple(SMTP_SETTINGS_KEYS)
    form.reset(smtpConfig.data)
  }

  useEffect(() => {
    loadConfig()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const loading = form.formState.isSubmitting

  return (
    <Form {...form}>
      <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
        <FormField
          control={form.control}
          name="smtp_host"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("settings.smtp.host_label")}</FormLabel>
              <FormControl>
                <Input placeholder={t("settings.smtp.host_placeholder")} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="smtp_port"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("settings.smtp.port_label")}</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  placeholder={t("settings.smtp.port_placeholder")}
                  {...field}
                  onChange={(e) => field.onChange(parseInt(e.target.value))}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="smtp_user"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("settings.smtp.user_label")}</FormLabel>
              <FormControl>
                <Input placeholder={t("settings.smtp.user_placeholder")} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="smtp_password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("settings.smtp.pass_label")}</FormLabel>
              <FormControl>
                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    placeholder={t("settings.smtp.pass_placeholder")}
                    {...field}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOffIcon className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <EyeIcon className="h-4 w-4 text-muted-foreground" />
                    )}
                  </Button>
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="smtp_from_email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("settings.smtp.from_email_label")}</FormLabel>
              <FormControl>
                <Input placeholder={t("settings.smtp.from_email_placeholder")} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="smtp_from_name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("settings.smtp.from_name_label")}</FormLabel>
              <FormControl>
                <Input placeholder={t("settings.smtp.from_name_placeholder")} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? `${t("common.save")}...` : t("common.save")}
        </Button>
      </form>
    </Form>
  )
}
