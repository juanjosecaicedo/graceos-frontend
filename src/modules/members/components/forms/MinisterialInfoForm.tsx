'use client'

import { useFormContext } from "react-hook-form"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { MemberFormValues } from "../../validations/memberFormValidation"
import { useTranslation } from "@/context/i18n-context"

export default function MinisterialInfoForm() {
  const form = useFormContext<MemberFormValues>()
  const errors = form.formState.errors.ministerial
  const { t } = useTranslation()

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="membershipDate">{t("members.form_fields.ministerial.membership_date")}</Label>
          <Input
            id="membershipDate"
            type="date"
            {...form.register("ministerial.membershipDate")}
            className={errors?.membershipDate ? "border-red-500" : ""}
          />
          {errors?.membershipDate && (
            <p className="text-sm text-red-500">{errors.membershipDate.message}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="spiritualLevel">{t("members.form_fields.ministerial.spiritual_level")}</Label>
          <Select
            value={form.watch("ministerial.spiritualLevel")}
            onValueChange={(value) => form.setValue("ministerial.spiritualLevel", value as MemberFormValues["ministerial"]["spiritualLevel"])}
          >
            <SelectTrigger>
              <SelectValue placeholder={t("members.form_fields.ministerial.select_level")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="new_believer">{t("members.ministerial_level.new_believer")}</SelectItem>
              <SelectItem value="growing">{t("members.ministerial_level.growing")}</SelectItem>
              <SelectItem value="mature">{t("members.ministerial_level.mature")}</SelectItem>
              <SelectItem value="leader">{t("members.ministerial_level.leader")}</SelectItem>
            </SelectContent>
          </Select>
          {errors?.spiritualLevel && (
            <p className="text-sm text-red-500">{errors.spiritualLevel.message}</p>
          )}
        </div>
      </div>

      <div className="flex items-center space-x-2">
        <Checkbox
          id="baptized"
          checked={form.watch("ministerial.baptized")}
          onCheckedChange={(checked) => form.setValue("ministerial.baptized", checked as boolean)}
        />
        <Label htmlFor="baptized">{t("members.form_fields.ministerial.is_baptized")}</Label>
      </div>

      {form.watch("ministerial.baptized") && (
        <div className="space-y-2">
          <Label htmlFor="baptismDate">{t("members.form_fields.ministerial.baptism_date")}</Label>
          <Input id="baptismDate" type="date" {...form.register("ministerial.baptismDate")} />
        </div>
      )}

      <div className="flex items-center space-x-2">
        <Checkbox
          id="isPastor"
          checked={form.watch("ministerial.isPastor")}
          onCheckedChange={(checked) => form.setValue("ministerial.isPastor", checked as boolean)}
        />
        <Label htmlFor="isPastor">{t("members.form_fields.ministerial.is_pastor")}</Label>
      </div>

      <div className="space-y-2">
        <Label htmlFor="skills">{t("members.form_fields.ministerial.skills")}</Label>
        <Textarea
          id="skills"
          placeholder={t("members.form_fields.ministerial.skills_placeholder")}
          {...form.register("ministerial.skills")}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="availability">{t("members.form_fields.ministerial.availability")}</Label>
        <Textarea
          id="availability"
          placeholder={t("members.form_fields.ministerial.availability_placeholder")}
          {...form.register("ministerial.availability")}
        />
      </div>
    </div>
  )
}
