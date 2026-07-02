"use client"

import { useRouter } from "next/navigation"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Form } from "@/components/ui/form"
import ChurchField from "@/components/forms/ChurchField"
import { useMembersMutations } from "@/modules/members/hooks/useMembersMutations"
import { useTranslation } from "@/context/i18n-context"
import { VisitorCreateData } from "@/modules/members/types/members"

const visitorSchema = z.object({
  first_name: z.string().min(2),
  last_name: z.string().min(2),
  membership_date: z.string().nonempty(),
  document_type: z.string().optional(),
  document_number: z.string().optional(),
  church_id: z.number().nullable().optional(),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().optional(),
  address: z.string().optional(),
  birth_date: z.string().optional(),
  gender: z.string().optional(),
  marital_status: z.string().optional(),
})

type VisitorFormValues = z.infer<typeof visitorSchema>

export function VisitorCreateForm() {
  const router = useRouter()
  const { t } = useTranslation()
  const { createVisitor } = useMembersMutations()

  const form = useForm<VisitorFormValues>({
    resolver: zodResolver(visitorSchema),
    defaultValues: {
      first_name: "",
      last_name: "",
      membership_date: new Date().toISOString().split("T")[0],
      document_type: "",
      document_number: "",
      church_id: undefined,
      email: "",
      phone: "",
      address: "",
      birth_date: "",
      gender: "",
      marital_status: "",
    },
  })

  const errors = form.formState.errors
  const watchedDocumentType = useWatch({ control: form.control, name: "document_type" })
  const watchedGender = useWatch({ control: form.control, name: "gender" })
  const watchedMaritalStatus = useWatch({ control: form.control, name: "marital_status" })

  const onSubmit = async (values: VisitorFormValues) => {
    const payload: VisitorCreateData = {
      first_name: values.first_name,
      last_name: values.last_name,
      membership_date: values.membership_date,
      document_type: values.document_type || null,
      document_number: values.document_number || null,
      church_id: values.church_id ?? null,
      email: values.email || null,
      phone: values.phone || null,
      address: values.address || null,
      birth_date: values.birth_date || null,
      gender: values.gender || null,
      marital_status: values.marital_status || null,
    }
    await createVisitor.mutateAsync(payload)
    router.push("/members/visitors")
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("members.visitors.form.title")}</CardTitle>
        <CardDescription>{t("members.visitors.form.description")}</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">

            {/* Nombre */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="first_name">{t("members.form_fields.personal.first_name")}</Label>
                <Input
                  id="first_name"
                  {...form.register("first_name")}
                  className={errors.first_name ? "border-red-500" : ""}
                />
                {errors.first_name && (
                  <p className="text-sm text-red-500">{errors.first_name.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="last_name">{t("members.form_fields.personal.last_name")}</Label>
                <Input
                  id="last_name"
                  {...form.register("last_name")}
                  className={errors.last_name ? "border-red-500" : ""}
                />
                {errors.last_name && (
                  <p className="text-sm text-red-500">{errors.last_name.message}</p>
                )}
              </div>
            </div>

            {/* Fecha de visita + Iglesia */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="membership_date">{t("members.visitors.form.membership_date")}</Label>
                <Input
                  id="membership_date"
                  type="date"
                  {...form.register("membership_date")}
                  className={errors.membership_date ? "border-red-500" : ""}
                />
                {errors.membership_date && (
                  <p className="text-sm text-red-500">{errors.membership_date.message}</p>
                )}
              </div>
              <ChurchField
                form={form}
                name="church_id"
                label={t("members.form_fields.personal.church")}
              />
            </div>

            {/* Documento */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{t("members.form_fields.personal.document_type")}</Label>
                <Select
                  value={watchedDocumentType}
                  onValueChange={(v) => form.setValue("document_type", v)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={t("members.form_fields.personal.select_type")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="national_id">{t("members.document_type.cedula")}</SelectItem>
                    <SelectItem value="passport">{t("members.document_type.pasaporte")}</SelectItem>
                    <SelectItem value="foreign_id">{t("members.document_type.cedula_extranjeria")}</SelectItem>
                    <SelectItem value="identity_card">{t("members.document_type.tarjeta_identidad")}</SelectItem>
                    <SelectItem value="other">{t("members.document_type.otro")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="document_number">{t("members.form_fields.personal.document_number")}</Label>
                <Input
                  id="document_number"
                  {...form.register("document_number")}
                  placeholder={t("members.form_fields.personal.document_placeholder")}
                />
              </div>
            </div>

            {/* Email + Teléfono */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="email">{t("members.form_fields.personal.email")}</Label>
                <Input
                  id="email"
                  type="email"
                  {...form.register("email")}
                  className={errors.email ? "border-red-500" : ""}
                />
                {errors.email && (
                  <p className="text-sm text-red-500">{errors.email.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">{t("members.form_fields.personal.phone")}</Label>
                <Input id="phone" {...form.register("phone")} />
              </div>
            </div>

            {/* Dirección */}
            <div className="space-y-2">
              <Label htmlFor="address">{t("members.form_fields.personal.address")}</Label>
              <Input id="address" {...form.register("address")} />
            </div>

            {/* Fecha nacimiento + Género + Estado civil */}
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="birth_date">{t("members.form_fields.personal.birth_date")}</Label>
                <Input id="birth_date" type="date" {...form.register("birth_date")} />
              </div>
              <div className="space-y-2">
                <Label>{t("members.form_fields.personal.gender")}</Label>
                <Select
                  value={watchedGender}
                  onValueChange={(v) => form.setValue("gender", v)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={t("members.form_fields.personal.select_gender")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">{t("members.form_fields.personal.gender_male")}</SelectItem>
                    <SelectItem value="female">{t("members.form_fields.personal.gender_female")}</SelectItem>
                    <SelectItem value="other">{t("members.form_fields.personal.gender_other")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>{t("members.form_fields.personal.marital_status")}</Label>
                <Select
                  value={watchedMaritalStatus}
                  onValueChange={(v) => form.setValue("marital_status", v)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={t("members.form_fields.personal.select_marital")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="single">{t("members.form_fields.personal.marital_single")}</SelectItem>
                    <SelectItem value="married">{t("members.form_fields.personal.marital_married")}</SelectItem>
                    <SelectItem value="divorced">{t("members.form_fields.personal.marital_divorced")}</SelectItem>
                    <SelectItem value="widowed">{t("members.form_fields.personal.marital_widowed")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push("/members/visitors")}
              >
                {t("members.visitors.form.cancel")}
              </Button>
              <Button type="submit" disabled={createVisitor.isPending}>
                {createVisitor.isPending
                  ? t("members.visitors.form.saving")
                  : t("members.visitors.form.save")}
              </Button>
            </div>

          </form>
        </Form>
      </CardContent>
    </Card>
  )
}
