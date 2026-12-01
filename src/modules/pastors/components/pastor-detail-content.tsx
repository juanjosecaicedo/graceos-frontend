"use client"

import { CalendarOff, Clock, FileText, User } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useTranslation } from "@/context/i18n-context"
import { AbsencesTab } from "@/modules/absences/components/absences-tab"
import { ContractsTab } from "@/modules/contracts/components/contracts-tab"
import { usePastor } from "@/modules/pastors/hooks/usePastorsQueries"
import { ChurchHistoriesTab } from "./church-histories/church-histories-tab"
import { PastorDetailSidebar } from "./detail/pastor-detail-sidebar"
import { PastorProfileTab } from "./detail/pastor-profile-tab"

export function PastorDetailContent({ pastorId }: { pastorId: string }) {
  const { t } = useTranslation()
  const { data, isLoading } = usePastor(pastorId)

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 flex flex-col gap-4">
          <Card className="border border-border/80 shadow-2xs">
            <CardContent className="pt-6 space-y-3 flex flex-col items-center">
              <Skeleton className="size-16 rounded-full mx-auto" />
              <Skeleton className="h-5 w-3/4 mx-auto" />
              <Skeleton className="h-4 w-1/2 mx-auto" />
            </CardContent>
          </Card>
        </div>
        <div className="lg:col-span-8"><Skeleton className="h-96 w-full rounded-xl" /></div>
      </div>
    )
  }

  if (!data) {
    return (
      <Card className="p-8 text-center border-dashed">
        <p className="text-sm text-muted-foreground">{t("pastors.detail.not_found")}</p>
      </Card>
    )
  }

  const attrs = data.attributes
  const member = attrs.member?.data
  const personName = member?.full_name || `${member?.first_name ?? ""} ${member?.last_name ?? ""}`.trim()

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <PastorDetailSidebar pastorId={pastorId} attrs={attrs} />

      <div className="lg:col-span-8 flex flex-col gap-4">
        <Tabs defaultValue="profile">
          <TabsList className="mb-2">
            <TabsTrigger value="profile" className="gap-1.5 text-xs"><User className="size-3.5" />{t("pastors.detail.tab_profile")}</TabsTrigger>
            <TabsTrigger value="contracts" className="gap-1.5 text-xs"><FileText className="size-3.5" />{t("pastors.detail.tab_contracts")}</TabsTrigger>
            <TabsTrigger value="history" className="gap-1.5 text-xs"><Clock className="size-3.5" />{t("pastors.detail.tab_history")}</TabsTrigger>
            <TabsTrigger value="absences" className="gap-1.5 text-xs"><CalendarOff className="size-3.5" />{t("pastors.detail.tab_absences")}</TabsTrigger>
          </TabsList>

          <TabsContent value="profile"><PastorProfileTab attrs={attrs} /></TabsContent>
          <TabsContent value="contracts"><ContractsTab parentType="pastors" parentId={pastorId} churchId={attrs.church_id} /></TabsContent>
          <TabsContent value="history"><ChurchHistoriesTab pastorId={pastorId} /></TabsContent>
          <TabsContent value="absences" className="pt-2">
            <AbsencesTab absentableType="pastor" absentableId={pastorId} churchId={attrs.church_id} personName={personName} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
