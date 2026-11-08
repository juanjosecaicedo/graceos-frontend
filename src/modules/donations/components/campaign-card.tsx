import { Pencil } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { PermissionGuard } from "@/components/auth/permission-guard"
import { cn, formatPrice } from "@/lib/utils"
import { PERMISSIONS } from "@/lib/permissions"
import type { CampaignResource } from "@/modules/donations/types/campaigns"
import type { TFunction } from "@/context/i18n-context"
import { percentageColor } from "./campaign-helpers"

interface CampaignCardProps {
  campaign: CampaignResource
  onEdit: (campaign: CampaignResource) => void
  t: TFunction
}

export function CampaignCard({ campaign, onEdit, t }: CampaignCardProps) {
  const rawProgress = parseFloat(campaign.attributes.progress)
  const clampedProgress = Number.isNaN(rawProgress) ? 0 : Math.min(Math.max(rawProgress, 0), 100)
  const donorCount = campaign.attributes.donors ?? 0

  return (
    <Card className="hover:shadow-lg transition-shadow duration-200">
      <CardHeader className="flex justify-between items-start flex-row">
        <div className="w-full">
          <CardTitle className="text-lg">{campaign.attributes.name}</CardTitle>
          <CardDescription>{t("donations.campaigns.card.goal", { amount: formatPrice(campaign.attributes.goal) })}</CardDescription>
        </div>
        <PermissionGuard permissions={[PERMISSIONS.DONATIONS.EDIT]}>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8 shrink-0"
            aria-label={t("donations.campaigns.actions.edit_campaign_aria", { name: campaign.attributes.name })}
            onClick={() => onEdit(campaign)}
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
          </Button>
        </PermissionGuard>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {campaign.attributes.progress && (
            <>
              <div className="flex justify-between text-sm">
                <span>{t("donations.campaigns.card.progress")}</span>
                <span>{campaign.attributes.progress}%</span>
              </div>
              <div
                role="progressbar"
                aria-valuenow={Math.round(clampedProgress)}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={t("donations.campaigns.card.progress_aria", { name: campaign.attributes.name, progress: campaign.attributes.progress })}
                className="w-full bg-muted rounded-full h-2"
              >
                <div className={cn("rounded-full h-2", percentageColor(campaign.attributes.progress))} style={{ width: `${clampedProgress}%` }} />
              </div>
            </>
          )}
          <div className="flex justify-between items-center mt-4">
            <div>
              <p className={cn("text-2xl font-bold", campaign.attributes.collected ? "text-green-700 dark:text-green-400" : "text-red-700 dark:text-red-400")}>
                {formatPrice(campaign.attributes.collected || "0")}
              </p>
              <p className="text-xs text-muted-foreground">{t("donations.campaigns.card.collected")}</p>
            </div>
            <div className="text-right">
              <p className="text-sm font-medium">
                {t(donorCount === 1 ? "donations.campaigns.card.donor_singular" : "donations.campaigns.card.donor_plural", { count: donorCount })}
              </p>
              <p className="text-xs text-muted-foreground">{t("donations.campaigns.card.participants")}</p>
            </div>
          </div>
          <div className="text-xs text-muted-foreground mt-2">
            {campaign.attributes.start_date} — {campaign.attributes.end_date}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

