"use client"

import { Clock, Palmtree, Stethoscope } from "lucide-react"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useTranslation } from "@/context/i18n-context"

interface Props {
  value: string
  onChange: (value: string) => void
}

export function AbsenceCategoryTabs({ value, onChange }: Props) {
  const { t } = useTranslation()
  return (
    <Tabs value={value} onValueChange={onChange} className="w-full">
      <TabsList className="bg-muted/40 p-1 border border-border/80 h-10">
        <TabsTrigger value="all" className="text-xs px-3 font-medium">{t("absences.tabs.all")}</TabsTrigger>
        <TabsTrigger value="vacation" className="text-xs px-3 font-medium gap-1.5">
          <Palmtree className="size-3.5 text-amber-500" />
          {t("absences.tabs.vacations")}
        </TabsTrigger>
        <TabsTrigger value="illness" className="text-xs px-3 font-medium gap-1.5">
          <Stethoscope className="size-3.5 text-rose-500" />
          {t("absences.tabs.illness")}
        </TabsTrigger>
        <TabsTrigger value="other" className="text-xs px-3 font-medium gap-1.5">
          <Clock className="size-3.5 text-blue-500" />
          {t("absences.tabs.other")}
        </TabsTrigger>
      </TabsList>
    </Tabs>
  )
}

