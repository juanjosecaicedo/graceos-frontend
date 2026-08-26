"use client"

import { useMemo, useState } from "react"
import { useForm, FormProvider, type Resolver } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@/components/ui/button"
import { Form } from "@/components/ui/form"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Spinner } from "@/components/ui/spinner"
import { User, Church, Briefcase, FileText, Save, ArrowLeft, AlertCircle } from "lucide-react"
import Link from "next/link"
import PersonalInfoForm from "./forms/PersonalInfoForm"
import MinisterialInfoForm from "./forms/MinisterialInfoForm"
import EmploymentInfoForm from "./forms/EmploymentInfoForm"
import AdditionalInfoForm from "./forms/AdditionalInfoForm"
import { useMemberForm, type MemberSectionKey } from "../hooks/useMemberForm"
import type { MemberFormValues } from "../validations/memberFormValidation"
import { cn } from "@/lib/utils"

interface MemberFormSectionsProps {
  initialData?: Partial<MemberFormValues>
  onSubmit: (data: MemberFormValues) => Promise<void>
  isSubmitting?: boolean
  submitButtonText?: string
  isPublic?: boolean
  backUrl?: string
}

const sectionIcons: Record<MemberSectionKey, React.ElementType> = {
  personal: User,
  ministerial: Church,
  employment: Briefcase,
  additional: FileText,
}

export default function MemberFormSections({
  initialData,
  onSubmit,
  isSubmitting = false,
  submitButtonText,
  isPublic = false,
  backUrl = "/members"
}: MemberFormSectionsProps) {
  const { form, t, sections } = useMemberForm({ initialData, isPublic })
  const [activeSection, setActiveSection] = useState<string>("personal")

  const scrollToSection = (key: string) => {
    setActiveSection(key)
    const element = document.getElementById(`section-${key}`)
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" })
    }
  }

  const handleSubmit = async (values: MemberFormValues) => {
    await onSubmit(values)
  }

  const errors = form.formState.errors
  const hasErrors = Object.keys(errors).length > 0

  return (
    <FormProvider {...form}>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="flex flex-col gap-6">
          {/* Section Navigation Quick Bar & Action Sticky Header */}
          <div className="sticky top-16 z-10 p-3 rounded-xl bg-background/95 backdrop-blur-md border border-border shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 flex-wrap">
              {sections.map((section) => {
                const Icon = sectionIcons[section.key]
                const sectionHasError = !!errors[section.key as keyof typeof errors]
                const isActive = activeSection === section.key
                return (
                  <button
                    key={section.key}
                    type="button"
                    onClick={() => scrollToSection(section.key)}
                    className={cn(
                      "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer border",
                      isActive
                        ? "bg-primary text-primary-foreground border-primary shadow-2xs"
                        : sectionHasError
                          ? "bg-destructive/10 text-destructive border-destructive/30"
                          : "bg-muted/60 text-muted-foreground border-border/50 hover:bg-muted hover:text-foreground"
                    )}
                  >
                    <Icon className="size-3.5 shrink-0" />
                    <span>{section.title}</span>
                    {sectionHasError && <AlertCircle className="size-3 text-destructive shrink-0" />}
                  </button>
                )
              })}
            </div>

            <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto justify-end">
              <Button asChild variant="outline" size="sm">
                <Link href={backUrl}>
                  <ArrowLeft data-icon="inline-start" />
                  {t("common.cancel") || "Cancelar"}
                </Link>
              </Button>
              <Button type="submit" size="sm" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Spinner data-icon="inline-start" />
                    {t("members.form_stepper.saving")}
                  </>
                ) : (
                  <>
                    <Save data-icon="inline-start" />
                    {submitButtonText || t("members.form_stepper.update_member")}
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Form Error Banner */}
          {hasErrors && (
            <div className="p-3.5 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive flex items-center gap-2 text-sm font-medium">
              <AlertCircle className="size-4 shrink-0" />
              <span>Por favor revisa las secciones con campos incompletos o con errores.</span>
            </div>
          )}

          {/* Form Sections */}
          <div className="flex flex-col gap-6">
            {sections.map((section) => {
              const Icon = sectionIcons[section.key]
              const sectionHasError = !!errors[section.key as keyof typeof errors]

              return (
                <Card
                  key={section.key}
                  id={`section-${section.key}`}
                  className={cn(
                    "scroll-mt-36 transition-all duration-200 border-border/80 shadow-2xs",
                    sectionHasError && "border-destructive/50"
                  )}
                >
                  <CardHeader className="flex flex-row items-center gap-3 border-b border-border/40 pb-4">
                    <div
                      className={cn(
                        "size-10 rounded-xl flex items-center justify-center shrink-0 border",
                        sectionHasError
                          ? "bg-destructive/10 text-destructive border-destructive/30"
                          : "bg-primary/10 text-primary border-primary/20"
                      )}
                    >
                      <Icon className="size-5" />
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <CardTitle className="text-base font-bold flex items-center gap-2">
                        {section.title}
                        {sectionHasError && (
                          <Badge variant="destructive" className="text-[10px] px-1.5 py-0">
                            Errores
                          </Badge>
                        )}
                      </CardTitle>
                      <CardDescription className="text-xs text-muted-foreground">
                        {section.description}
                      </CardDescription>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-6">
                    {section.key === "personal" && <PersonalInfoForm isPublic={isPublic} />}
                    {section.key === "ministerial" && <MinisterialInfoForm />}
                    {section.key === "employment" && <EmploymentInfoForm />}
                    {section.key === "additional" && <AdditionalInfoForm />}
                  </CardContent>
                </Card>
              )
            })}
          </div>

          {/* Bottom Action Footer */}
          <div className="flex items-center justify-between p-4 rounded-xl bg-card border border-border/80 shadow-2xs">
            <Button asChild variant="ghost" size="sm">
              <Link href={backUrl}>
                <ArrowLeft data-icon="inline-start" />
                {t("common.cancel") || "Cancelar"}
              </Link>
            </Button>

            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Spinner data-icon="inline-start" />
                  {t("members.form_stepper.saving")}
                </>
              ) : (
                <>
                  <Save data-icon="inline-start" />
                  {submitButtonText || t("members.form_stepper.update_member")}
                </>
              )}
            </Button>
          </div>
        </form>
      </Form>
    </FormProvider>
  )
}
