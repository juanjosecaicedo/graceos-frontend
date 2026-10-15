"use client";

import { useFormContext, Controller } from "react-hook-form";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import TagsInputField from "@/components/form/tags-Input-field";
import type { MemberFormValues } from "../../validations/memberFormValidation";
import { useTranslation } from "@/context/i18n-context";

export default function MinisterialInfoForm() {
  const form = useFormContext<MemberFormValues>();
  const errors = form.formState.errors.ministerial;
  const { t } = useTranslation();

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <Field data-invalid={!!errors?.membershipDate}>
          <FieldLabel htmlFor="membershipDate">
            {t("members.form_fields.ministerial.membership_date")}
          </FieldLabel>
          <Input
            id="membershipDate"
            type="date"
            {...form.register("ministerial.membershipDate")}
            aria-invalid={!!errors?.membershipDate}
          />
          {errors?.membershipDate && (
            <FieldError errors={[errors.membershipDate]} />
          )}
        </Field>
        <Controller
          name="ministerial.spiritualLevel"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="spiritualLevel">
                {t("members.form_fields.ministerial.spiritual_level")}
              </FieldLabel>
              <Select
                value={field.value}
                onValueChange={field.onChange}
              >
                <SelectTrigger id="spiritualLevel" aria-invalid={fieldState.invalid}>
                  <SelectValue
                    placeholder={t("members.form_fields.ministerial.select_level")}
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="new_believer">
                    {t("members.ministerial_level.new_believer")}
                  </SelectItem>
                  <SelectItem value="growing">
                    {t("members.ministerial_level.growing")}
                  </SelectItem>
                  <SelectItem value="mature">
                    {t("members.ministerial_level.mature")}
                  </SelectItem>
                  <SelectItem value="leader">
                    {t("members.ministerial_level.leader")}
                  </SelectItem>
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </div>

      <Controller
        name="ministerial.baptized"
        control={form.control}
        render={({ field }) => (
          <div className="flex items-center space-x-2">
            <Checkbox
              id="baptized"
              checked={field.value}
              onCheckedChange={field.onChange}
            />
            <FieldLabel htmlFor="baptized" className="font-normal cursor-pointer">
              {t("members.form_fields.ministerial.is_baptized")}
            </FieldLabel>
          </div>
        )}
      />

      {form.watch("ministerial.baptized") && (
        <Field data-invalid={!!errors?.baptismDate}>
          <FieldLabel htmlFor="baptismDate">
            {t("members.form_fields.ministerial.baptism_date")}
          </FieldLabel>
          <Input
            id="baptismDate"
            type="date"
            {...form.register("ministerial.baptismDate")}
            aria-invalid={!!errors?.baptismDate}
          />
          {errors?.baptismDate && <FieldError errors={[errors.baptismDate]} />}
        </Field>
      )}

      <Controller
        name="ministerial.isPastor"
        control={form.control}
        render={({ field }) => (
          <div className="flex items-center space-x-2">
            <Checkbox
              id="isPastor"
              checked={field.value}
              onCheckedChange={field.onChange}
            />
            <FieldLabel htmlFor="isPastor" className="font-normal cursor-pointer">
              {t("members.form_fields.ministerial.is_pastor")}
            </FieldLabel>
          </div>
        )}
      />

      <TagsInputField
        form={form}
        name="ministerial.skills"
        label={t("members.form_fields.ministerial.skills")}
        placeholder={t("members.form_fields.ministerial.skills_placeholder")}
      />

      <Field data-invalid={!!errors?.availability}>
        <FieldLabel htmlFor="availability">
          {t("members.form_fields.ministerial.availability")}
        </FieldLabel>
        <Textarea
          id="availability"
          placeholder={t(
            "members.form_fields.ministerial.availability_placeholder",
          )}
          {...form.register("ministerial.availability")}
          aria-invalid={!!errors?.availability}
        />
        {errors?.availability && <FieldError errors={[errors.availability]} />}
      </Field>
    </div>
  );
}
