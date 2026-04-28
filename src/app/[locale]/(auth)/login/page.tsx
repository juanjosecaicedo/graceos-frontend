"use client"

import { useState, useEffect } from "react"
import { signIn } from "next-auth/react"
import { useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, AlertCircle } from "lucide-react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { loginSchema } from "@/lib/validations"
import { z } from "zod"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import AuthLayout from "@/components/auth/layout"
import Link from "next/link"
import PasswordField from "@/components/forms/PasswordField"
import { useTranslation } from "@/context/i18n-context"

function getErrorMessage(t: (key: string) => string, errorCode?: string | null): string {
  switch (errorCode) {
    case "CredentialsSignin":
    case "credentials":
      return t("login.invalid_credentials")
    case "AccountLocked":
      return t("login.account_locked")
    default:
      return t("login.invalid_credentials")
  }
}

export default function LoginPage() {
  const { locale, t } = useTranslation()
  const searchParams = useSearchParams()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  // Detect errors injected by next-auth via URL params (e.g. ?error=CredentialsSignin)
  useEffect(() => {
    const urlError = searchParams.get("error")
    if (urlError) {
      setError(getErrorMessage(t, urlError))
    }
  }, [searchParams, t])

  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  })

  const onSubmit = async (data: z.infer<typeof loginSchema>) => {
    setIsLoading(true)
    setError("")
    try {
      const result = await signIn("credentials", {
        email: data.email,
        password: data.password,
        redirect: false,
      })

      // next-auth v5 beta can return ok:true even on failure; also check result.error
      if (!result || result.error || !result.ok) {
        setError(getErrorMessage(t, result?.error))
        return
      }

      window.location.href = `/${locale}/dashboard`
    } catch {
      setError(t("login.connection_error"))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AuthLayout title="login.title">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("login.email_label")}</FormLabel>
                  <FormControl>
                    <Input placeholder="correo@iglesia.com" autoComplete="email" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="space-y-2">
            <PasswordField control={form.control} name="password" label={t("login.password_label")} placeholder="Contraseña" />
          </div>

          {error && (
            <Alert variant="destructive" role="alert" aria-live="polite">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="flex justify-end">
            <Link href="/forgot-password" className="text-sm text-muted-foreground hover:text-primary">
              {t('login.forgot_password')}
            </Link>
          </div>

          <Button type="submit" className="w-full mt-4" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {t("login.signin_loading")}
              </>
            ) : (
              t("login.submit_button")
            )}
          </Button>
        </form>
      </Form>
    </AuthLayout>
  )
}
