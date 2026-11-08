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
import { DonationFormData } from "@/modules/donations/validations"
import { DonationResource } from "@/modules/donations/types/donations"
import { CampaignResource } from "@/modules/donations/types/campaigns"
import { useTranslation } from "@/context/i18n-context"
import { DonationFormFields } from "./donation-form-fields"

interface DonationFormDialogProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  form: UseFormReturn<DonationFormData>
  onSubmit: (data: DonationFormData) => Promise<void>
  selectedDonation: DonationResource | null
  onReset: () => void
  campaigns: CampaignResource[]
  churchId?: number
}

export function DonationFormDialog({
  isOpen,
  onOpenChange,
  form,
  onSubmit,
  selectedDonation,
  onReset,
  campaigns,
  churchId,
}: DonationFormDialogProps) {
  const { t } = useTranslation()
  const baseId = useId()

  const ids = useMemo(
    () => ({
      campaign: `${baseId}-campaignId`,
      listbox: `${baseId}-campaign-listbox`,
      donor: `${baseId}-donor`,
      member: `${baseId}-memberId`,
      hint: `${baseId}-donor-hint`,
      type: `${baseId}-type`,
      note: `${baseId}-note`,
    }),
    [baseId]
  )

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button onClick={onReset}>
          <Plus className="mr-2 h-4 w-4" aria-hidden="true" />
          {t("donations.actions.new_donation")}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {selectedDonation ? t("donations.form.edit_title") : t("donations.form.create_title")}
          </DialogTitle>
          <DialogDescription>
            {selectedDonation ? t("donations.form.edit_description") : t("donations.form.create_description")}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <DonationFormFields form={form} campaigns={campaigns} churchId={churchId} ids={ids} t={t} />
          <DialogFooter className="mt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {t("donations.actions.cancel")}
            </Button>
            <Button type="submit" className="ml-2" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting
                ? t("donations.actions.saving")
                : selectedDonation
                  ? t("donations.actions.update_donation")
                  : t("donations.actions.create_donation")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
