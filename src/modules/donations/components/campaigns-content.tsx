"use client"

import { useMemo, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { CampaignFormData, getCampaignSchema } from "@/modules/donations/validations"
import { CampaignResource } from "@/modules/donations/types/campaigns"
import { useCampaigns, useDonationCategories } from "@/modules/donations/hooks/useCampaignsQueries"
import { useCampaignsMutations } from "@/modules/donations/hooks/useCampaignsMutations"
import DonationsContent from "./donations-content"
import { useTranslation } from "@/context/i18n-context"
import { CampaignCard } from "./campaign-card"
import { CampaignsHeader } from "./campaigns-header"

export default function CampaignsContent() {
  const { t } = useTranslation()
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedCampaign, setSelectedCampaign] = useState<CampaignResource | null>(null)

  const { data: campaignsData, isLoading: loadingCampaigns } = useCampaigns({ perPage: 100 })
  const { data: categoriesData } = useDonationCategories({ perPage: 100 })
  const campaigns = useMemo(() => campaignsData?.data ?? [], [campaignsData])
  const categories = useMemo(() => categoriesData?.data ?? [], [categoriesData])
  const { create, update, isLoading: isMutating } = useCampaignsMutations()

  const form = useForm<CampaignFormData>({
    resolver: zodResolver(useMemo(() => getCampaignSchema(t), [t])),
    defaultValues: { name: "", description: "", goal: 0, startDate: new Date(), endDate: new Date(), categoryId: undefined as unknown as number, churchId: null },
  })

  const onSubmit = async (formData: CampaignFormData) => {
    if (!selectedCampaign) create.mutate(formData)
    else update.mutate({ id: selectedCampaign.id, ...formData })
    form.reset()
    setIsDialogOpen(false)
    setSelectedCampaign(null)
  }

  const handleEdit = (campaign: CampaignResource) => {
    setSelectedCampaign(campaign)
    form.reset({
      name: campaign.attributes.name,
      description: campaign.attributes.description,
      goal: Number(campaign.attributes.goal),
      startDate: new Date(campaign.attributes.start_date),
      endDate: new Date(campaign.attributes.end_date),
      categoryId: campaign.attributes.category_id,
      churchId: campaign.attributes.church_id,
    })
    setIsDialogOpen(true)
  }

  const isLoadingGrid = loadingCampaigns || isMutating

  return (
    <div className="space-y-5">
      <CampaignsHeader
        isDialogOpen={isDialogOpen}
        setIsDialogOpen={setIsDialogOpen}
        form={form}
        onSubmit={onSubmit}
        selectedCampaign={selectedCampaign}
        onReset={() => { setSelectedCampaign(null); form.reset() }}
        categories={categories}
        t={t}
      />

      <section aria-label={t("donations.campaigns.section_label")} aria-busy={isLoadingGrid} className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {isLoadingGrid
          ? [1, 2, 3].map((i) => (
              <Card key={i}>
                <CardHeader><div aria-hidden="true" className="h-5 bg-muted animate-pulse rounded w-3/4" /></CardHeader>
                <CardContent><div aria-hidden="true" className="h-16 bg-muted animate-pulse rounded" /></CardContent>
              </Card>
            ))
          : campaigns.map((c) => <CampaignCard key={c.id} campaign={c} onEdit={handleEdit} t={t} />)}
      </section>

      {!loadingCampaigns && campaigns.length === 0 && (
        <div role="status" className="flex flex-col items-center justify-center h-52">
          <p className="text-sm">{t("donations.campaigns.empty.title")}</p>
          <p className="text-muted-foreground text-sm">{t("donations.campaigns.empty.description")}</p>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>{t("donations.donors_section.title")}</CardTitle>
          <CardDescription>{t("donations.donors_section.description")}</CardDescription>
        </CardHeader>
        <CardContent><DonationsContent campaigns={campaigns} /></CardContent>
      </Card>
    </div>
  )
}
