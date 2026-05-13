"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import MemberFormStepper from "@/modules/members/components/MemberFormStepper"
import { transformMemberFormToApiFormat } from "@/modules/members/utils/formTransformers"
import type { MemberFormValues } from "@/modules/members/validations/memberFormValidation"
import { usePublicMemberMutations } from "@/modules/members/hooks/usePublicMemberMutations"
import { useTranslation } from "@/context/i18n-context"
import { Button } from "@/components/ui/button"
import { CheckCircle2 } from "lucide-react"

export default function PublicMemberRegistrationPage() {
  const router = useRouter()
  const { register, isLoading } = usePublicMemberMutations()
  const { t } = useTranslation()
  const [isSuccess, setIsSuccess] = useState(false)

  const handleSubmit = async (data: MemberFormValues) => {
    const apiData = transformMemberFormToApiFormat(data)
    await register.mutateAsync(apiData as any)
    setIsSuccess(true)
  }

  if (isSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/10 via-background to-secondary/10 p-4">
        <Card className="max-w-md w-full border-2 border-primary/20 shadow-2xl backdrop-blur-sm bg-background/80">
          <CardHeader className="text-center space-y-4">
            <div className="flex justify-center">
              <div className="bg-primary/10 p-3 rounded-full">
                <CheckCircle2 className="h-12 w-12 text-primary animate-in zoom-in duration-500" />
              </div>
            </div>
            <CardTitle className="text-3xl font-bold tracking-tight">
              ¡Registro Exitoso!
            </CardTitle>
            <CardDescription className="text-lg">
              Gracias por registrarte como miembro. Tu información ha sido guardada correctamente.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center pt-4">
            <Button onClick={() => router.push("/login")} className="w-full sm:w-auto px-8 py-6 text-lg">
              Ir al inicio de sesión
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-primary/5 via-background to-secondary/5 p-4 py-12">
      <div className="w-full max-w-4xl space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl text-primary">
            Registro de Miembro
          </h1>
          <p className="text-xl text-muted-foreground">
            Únete a nuestra comunidad completando el siguiente formulario.
          </p>
        </div>

        <Card className="border-none shadow-2xl bg-background/95 backdrop-blur-md">
          <CardHeader className="border-b bg-muted/30 pb-8">
            <CardTitle className="text-2xl">{t("members.form.title")}</CardTitle>
            <CardDescription>
              {t("members.form.create_description")}
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-8">
            <MemberFormStepper
              onSubmit={handleSubmit}
              submitButtonText="Finalizar Registro"
              isSubmitting={isLoading}
              isPublic={true}
            />
          </CardContent>
        </Card>

        <div className="text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} Sistema de Administración de Iglesia. Todos los derechos reservados.
        </div>
      </div>
    </div>
  )
}
