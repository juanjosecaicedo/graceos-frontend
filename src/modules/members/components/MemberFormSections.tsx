"use client"

import { useEffect, useState } from "react"
import { FormProvider } from "react-hook-form"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { Save, ArrowLeft } from "lucide-react"
import Link from "next/link"
import { useMemberForm } from "../hooks/useMemberForm"
import type { MemberFormValues } from "../validations/memberFormValidation"
import { MemberFormHeader } from "./forms/MemberFormHeader"
import { MemberFormSectionCard } from "./forms/MemberFormSectionCard"

interface MemberFormSectionsProps {
  initialData?: Partial<MemberFormValues>
  onSubmit: (data: MemberFormValues) => Promise<void>
  isSubmitting?: boolean
  submitButtonText?: string
  isPublic?: boolean
  backUrl?: string
}

export default function MemberFormSections({
  initialData,
  onSubmit,
  isSubmitting = false,
  submitButtonText,
  isPublic = false,
  backUrl = "/members",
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

  // Links such as /members/1/edit#section-ministerial open on their section.
  useEffect(() => {
    document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ block: "start" })
  }, [])

  const errors = form.formState.errors
  const hasErrors = Object.keys(errors).length > 0

  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-6">
        <MemberFormHeader
          sections={sections}
          activeSection={activeSection}
          onSelectSection={scrollToSection}
          errors={errors}
          hasErrors={hasErrors}
          isSubmitting={isSubmitting}
          submitButtonText={submitButtonText}
          backUrl={backUrl}
          t={t}
        />

        <div className="flex flex-col gap-6">
          {sections.map((section) => (
            <MemberFormSectionCard
              key={section.key}
              section={section}
              hasError={!!errors[section.key as keyof typeof errors]}
              isPublic={isPublic}
            />
          ))}
        </div>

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
    </FormProvider>
  )
}
