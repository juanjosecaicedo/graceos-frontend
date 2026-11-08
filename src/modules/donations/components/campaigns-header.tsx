import Link from "next/link"
import { UseFormReturn } from "react-hook-form"
import { Button } from "@/components/ui/button"
import { PermissionGuard } from "@/components/auth/permission-guard"
import { PERMISSIONS } from "@/lib/permissions"
import type { CampaignFormData } from "@/modules/donations/validations"
import type { CampaignResource, DonationCategoryResource } from "@/modules/donations/types/campaigns"
import type { TFunction } from "@/context/i18n-context"
import { CampaignFormDialog } from "./campaign-form-dialog"

interface CampaignsHeaderProps {
  isDialogOpen: boolean
  setIsDialogOpen: (open: boolean) => void
  form: UseFormReturn<CampaignFormData>
  onSubmit: (data: CampaignFormData) => Promise<void>
  selectedCampaign: CampaignResource | null
  onReset: () => void
  categories: DonationCategoryResource[]
  t: TFunction
}

export function CampaignsHeader({
  isDialogOpen,
  setIsDialogOpen,
  form,
  onSubmit,
  selectedCampaign,
  onReset,
  categories,
  t,
}: CampaignsHeaderProps) {
  return (
    <div className="flex justify-between items-center">
      <div />
      <div className="flex items-center gap-2">
        <Button variant="link" asChild>
          <Link href="/finances/donation-categories">{t("donations.campaigns.actions.donation_categories")}</Link>
        </Button>
        <PermissionGuard permissions={[PERMISSIONS.DONATIONS.CREATE]}>
          <CampaignFormDialog
            isOpen={isDialogOpen}
            onOpenChange={setIsDialogOpen}
            form={form}
            onSubmit={onSubmit}
            selectedCampaign={selectedCampaign}
            onReset={onReset}
            categories={categories}
          />
        </PermissionGuard>
      </div>
    </div>
  )
}

