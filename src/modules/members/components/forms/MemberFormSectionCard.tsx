"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { User, Church, FileText } from "lucide-react"
import PersonalInfoForm from "./PersonalInfoForm"
import MinisterialInfoForm from "./MinisterialInfoForm"
import AdditionalInfoForm from "./AdditionalInfoForm"
import type { MemberSectionKey } from "../../hooks/useMemberForm"
import { cn } from "cn"

const sectionIcons: Record<MemberSectionKey, React.ElementType> = {
  personal: User,
  ministerial: Church,
  additional: FileText,
}

interface MemberFormSectionCardProps {
  section: { key: MemberSectionKey; title: string; description: string }
  hasError: boolean
  isPublic?: boolean
}

export const MemberFormSectionCard = ({
  section,
  hasError,
  isPublic = false,
}: MemberFormSectionCardProps) => {
  const Icon = sectionIcons[section.key]

  return (
    <Card
      id={`section-${section.key}`}
      className={cn(
        "scroll-mt-36 transition-all duration-200 border-border/80 shadow-2xs",
        hasError && "border-destructive/50"
      )}
    >
      <CardHeader className="flex flex-row items-center gap-3 border-b border-border/40 pb-4">
        <div
          className={cn(
            "size-10 rounded-xl flex items-center justify-center shrink-0 border",
            hasError
              ? "bg-destructive/10 text-destructive border-destructive/30"
              : "bg-primary/10 text-primary border-primary/20"
          )}
        >
          <Icon className="size-5" />
        </div>
        <div className="flex flex-col gap-0.5">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            {section.title}
            {hasError && (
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
        {section.key === "additional" && <AdditionalInfoForm />}
      </CardContent>
    </Card>
  )
}

