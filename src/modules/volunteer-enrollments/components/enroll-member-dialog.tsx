"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Loader2 } from "lucide-react"
import MemberComboboxField from "@/components/Member"
import { useTranslation } from "@/context/i18n-context"
import { getEnrollMemberSchema, type EnrollMemberFormData } from "@/modules/volunteer-enrollments/validations"
import { useVolunteerEnrollmentsMutations } from "@/modules/volunteer-enrollments/hooks/useVolunteerEnrollmentsMutations"

interface EnrollMemberDialogProps {
  opportunityId: string | number
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function EnrollMemberDialog({ opportunityId, open, onOpenChange }: EnrollMemberDialogProps) {
  const { t } = useTranslation()
  const { createEnrollment } = useVolunteerEnrollmentsMutations()

  const form = useForm<EnrollMemberFormData>({
    resolver: zodResolver(getEnrollMemberSchema(t)),
    defaultValues: { member_id: undefined, notes: "" },
  })

  const onSubmit = async (data: EnrollMemberFormData) => {
    await createEnrollment.mutateAsync({
      volunteer_opportunity_id: Number(opportunityId),
      member_id: data.member_id,
      notes: data.notes || undefined,
    })
    form.reset()
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("volunteering.enrollments.dialogs.enroll_title")}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="member_id"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>{t("volunteering.enrollments.dialogs.member_label")}</FormLabel>
                  <MemberComboboxField
                    type="openField"
                    value={field.value ?? null}
                    placeholder={t("volunteering.enrollments.dialogs.member_placeholder")}
                    onChange={(value) => field.onChange(value)}
                  />
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("volunteering.enrollments.dialogs.notes_label")}</FormLabel>
                  <FormControl>
                    <Textarea rows={3} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                {t("common.cancel")}
              </Button>
              <Button type="submit" disabled={createEnrollment.isPending}>
                {createEnrollment.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {t("volunteering.enrollments.dialogs.enroll_submit")}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
