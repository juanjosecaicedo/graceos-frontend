"use client"

import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { Save, ArrowLeft, AlertCircle, User, Church, FileText } from "lucide-react"
import Link from "next/link"
import { cn } from "cn"
import type { MemberSectionKey } from "../../hooks/useMemberForm"
import type { FieldErrors } from "react-hook-form"
import type { TFunction } from "@/context/i18n-context"

const sectionIcons: Record<MemberSectionKey, React.ElementType> = {
  personal: User,
  ministerial: Church,
  additional: FileText,
}

interface MemberFormHeaderProps {
  sections: Array<{ key: MemberSectionKey; title: string; description: string }>
  activeSection: string
  onSelectSection: (key: string) => void
  errors: FieldErrors
  hasErrors: boolean
  isSubmitting: boolean
  submitButtonText?: string
  backUrl: string
  t: TFunction
}

export const MemberFormHeader = ({
  sections, activeSection, onSelectSection, errors, hasErrors,
  isSubmitting, submitButtonText, backUrl, t,
}: MemberFormHeaderProps) => (
  <>
    <div className="sticky top-16 z-10 p-3 rounded-xl bg-background/95 backdrop-blur-md border border-border shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
      <div className="flex items-center gap-1.5 flex-wrap">
        {sections.map((sec) => {
          const Icon = sectionIcons[sec.key]
          const hasErr = !!errors[sec.key as keyof typeof errors]
          const active = activeSection === sec.key
          return (
            <button
              key={sec.key}
              type="button"
              onClick={() => onSelectSection(sec.key)}
              className={cn(
                "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer border",
                active ? "bg-primary text-primary-foreground border-primary shadow-2xs"
                  : hasErr ? "bg-destructive/10 text-destructive border-destructive/30"
                  : "bg-muted/60 text-muted-foreground border-border/50 hover:bg-muted hover:text-foreground"
              )}
            >
              <Icon className="size-3.5 shrink-0" />
              <span>{sec.title}</span>
              {hasErr && <AlertCircle className="size-3 text-destructive shrink-0" />}
            </button>
          )
        })}
      </div>
      <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto justify-end">
        <Button asChild variant="outline" size="sm">
          <Link href={backUrl}><ArrowLeft data-icon="inline-start" />{t("common.cancel") || "Cancelar"}</Link>
        </Button>
        <Button type="submit" size="sm" disabled={isSubmitting}>
          {isSubmitting ? (
            <><Spinner data-icon="inline-start" />{t("members.form_stepper.saving")}</>
          ) : (
            <><Save data-icon="inline-start" />{submitButtonText || t("members.form_stepper.update_member")}</>
          )}
        </Button>
      </div>
    </div>
    {hasErrors && (
      <div className="p-3.5 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive flex items-center gap-2 text-sm font-medium">
        <AlertCircle className="size-4 shrink-0" />
        <span>Por favor revisa las secciones con campos incompletos o con errores.</span>
      </div>
    )}
  </>
)
