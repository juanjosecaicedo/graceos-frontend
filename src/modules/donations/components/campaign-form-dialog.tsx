"use client"

import { useId, useMemo } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Plus } from "lucide-react"
import { UseFormReturn } from "react-hook-form"
import { CampaignFormData } from "@/modules/donations/validations"
import { CampaignResource, DonationCategoryResource } from "@/modules/donations/types/campaigns"
import { useTranslation } from "@/context/i18n-context"
import { CampaignFormFields } from "./campaign-form-fields"

interface CampaignFormDialogProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  form: UseFormReturn<CampaignFormData>
  onSubmit: (data: CampaignFormData) => Promise<void>
  selectedCampaign: CampaignResource | null
  onReset: () => void
  categories: DonationCategoryResource[]
}

export function CampaignFormDialog({
  isOpen,
  onOpenChange,
  form,
  onSubmit,
  selectedCampaign,
  onReset,
  categories,
}: CampaignFormDialogProps) {
  const { t } = useTranslation()
  const baseId = useId()

  const ids = useMemo(
    () => ({
      name: `${baseId}-name`,
      description: `${baseId}-description`,
      category: `${baseId}-categoryId`,
      combobox: `${baseId}-category-listbox`,
      church: `${baseId}-churchId`,
    }),
    [baseId]
  )

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button onClick={onReset}>
          <Plus className="mr-2 h-4 w-4" aria-hidden="true" />
          {t("donations.campaigns.actions.new_campaign")}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {selectedCampaign
              ? t("donations.campaigns.form.edit_title", { name: selectedCampaign.attributes.name })
              : t("donations.campaigns.form.create_title")}
          </DialogTitle>
          <DialogDescription>
            {selectedCampaign
              ? t("donations.campaigns.form.edit_description")
              : t("donations.campaigns.form.create_description")}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CampaignFormFields form={form} categories={categories} ids={ids} t={t} />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {t("donations.actions.cancel")}
            </Button>
            <Button type="submit" className="ml-2" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting
                ? t("donations.actions.saving")
                : selectedCampaign
                  ? t("donations.campaigns.actions.update_campaign")
                  : t("donations.campaigns.actions.create_campaign")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
