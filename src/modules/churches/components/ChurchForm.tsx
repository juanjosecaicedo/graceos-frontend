'use client'

import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { getChurchSchema, type ChurchFormData } from "@/modules/churches/validations"
import { ChurchAttributes } from "@/modules/churches/types"
import { useChurchesMutations } from "@/modules/churches/hooks/useChurchesMutations"
import { useTranslation } from "@/context/i18n-context"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import DistrictField from "@/components/forms/DistrictField"
import DateField from "@/components/forms/DateField"
import ChurchField from "@/components/forms/ChurchField"
import MemberComboboxField from "@/components/Member"
import { ColorSelectField } from "@/components/forms/ColorSelectField"
import { DEFAULT_COLOR } from "@/lib/utils"
import { MapPin } from "lucide-react"
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip"

interface ChurchFormProps {
  mode: "create" | "edit"
  initial_data?: ChurchAttributes
  id?: string | number
}

export function ChurchForm({ mode, initial_data, id }: ChurchFormProps) {
  const router = useRouter()
  const { t } = useTranslation()
  const { create, update } = useChurchesMutations()

  const form = useForm<ChurchFormData>({
    resolver: zodResolver(getChurchSchema(t)),
    defaultValues: {
      name: initial_data?.name ?? "",
      type: initial_data?.type ?? "church",
      address: initial_data?.address ?? "",
      city: initial_data?.city ?? "",
      state: initial_data?.state ?? "",
      email: initial_data?.email ?? "",
      foundation_date: initial_data?.foundation_date ?? "",
      latitude: initial_data?.latitude ?? null,
      longitude: initial_data?.longitude ?? null,
      status: initial_data?.status ?? "active",
      color: initial_data?.color ?? DEFAULT_COLOR,
      district_id: initial_data?.district_id ?? null,
      parent_id: initial_data?.parent_id ?? null,
      responsible_id: null,
      assistant_id: null,
    },
  })

  const onSubmit = async (data: ChurchFormData) => {
    if (mode === "create") {
      await create.mutateAsync(data)
    } else {
      await update.mutateAsync({ id: id!, ...data })
    }
    router.push("/churches")
    router.refresh()
  }

  const isSubmitting = form.formState.isSubmitting || create.isPending || update.isPending

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("churches.form.name_label")}</FormLabel>
                <FormControl>
                  <Input placeholder={t("churches.form.name_placeholder")} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="type"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("churches.form.type_label")}</FormLabel>
                <Select onValueChange={field.onChange} value={field.value ?? ''}>
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder={t("churches.form.type_placeholder")} />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="church">{t("churches.types.church")}</SelectItem>
                    <SelectItem value="child_church">{t("churches.types.child_church")}</SelectItem>
                    <SelectItem value="cell">{t("churches.types.cell")}</SelectItem>
                    <SelectItem value="preaching_point">{t("churches.types.preaching_point")}</SelectItem>
                    <SelectItem value="mission_field">{t("churches.types.mission_field")}</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="address"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("churches.form.address_label")}</FormLabel>
                <FormControl>
                  <Input placeholder={t("churches.form.address_placeholder")} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="flex gap-4 w-full items-end">
            <FormField
              control={form.control}
              name="latitude"
              render={({ field }) => (
                <FormItem className="w-full">
                  <FormLabel>{t("churches.form.latitude_label")}</FormLabel>
                  <FormControl>
                    <Input
                      placeholder={t("churches.form.latitude_placeholder")}
                      {...field}
                      value={field.value ?? ''}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="longitude"
              render={({ field }) => (
                <FormItem className="w-full">
                  <FormLabel>{t("churches.form.longitude_label")}</FormLabel>
                  <FormControl>
                    <Input
                      placeholder={t("churches.form.longitude_placeholder")}
                      {...field}
                      value={field.value ?? ''}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    type="button"
                    variant="secondary"
                    title={t("churches.form.use_my_location")}
                    onClick={() => {
                      if (navigator.geolocation) {
                        navigator.geolocation.getCurrentPosition((position) => {
                          form.setValue("latitude", position.coords.latitude.toString())
                          form.setValue("longitude", position.coords.longitude.toString())
                        })
                      }
                    }}
                  >
                    <MapPin className="w-4 h-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{t("churches.form.use_my_location")}</p>
                </TooltipContent>
              </Tooltip>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="city"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("churches.form.city_label")}</FormLabel>
                <FormControl>
                  <Input placeholder={t("churches.form.city_placeholder")} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="state"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("churches.form.state_label")}</FormLabel>
                <FormControl>
                  <Input placeholder={t("churches.form.state_placeholder")} {...field} value={field.value ?? ''} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("churches.form.email_label")}</FormLabel>
                <FormControl>
                  <Input type="email" placeholder={t("churches.form.email_placeholder")} {...field} value={field.value ?? ''} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <ColorSelectField
            control={form.control}
            name="color"
            label={t("churches.form.color_label")}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <DateField
            form={form}
            name="foundation_date"
            label={t("churches.form.foundation_date_label")}
            placeholder={t("churches.form.foundation_date_placeholder")}
          />
          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("churches.form.status_label")}</FormLabel>
                <Select onValueChange={field.onChange} value={field.value ?? ''}>
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder={t("churches.form.status_placeholder")} />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="active">{t("churches.statuses.active")}</SelectItem>
                    <SelectItem value="development">{t("churches.statuses.development")}</SelectItem>
                    <SelectItem value="inactive">{t("churches.statuses.inactive")}</SelectItem>
                    <SelectItem value="closed">{t("churches.statuses.closed")}</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="responsible_id"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>{t("churches.form.responsible_label")}</FormLabel>
                <MemberComboboxField
                  type="formField"
                  field={field}
                  placeholder={t("churches.form.responsible_placeholder")}
                />
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="assistant_id"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>{t("churches.form.assistant_label")}</FormLabel>
                <MemberComboboxField
                  type="formField"
                  field={field}
                  placeholder={t("churches.form.assistant_placeholder")}
                />
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <ChurchField
          form={form}
          name="parent_id"
          label={t("churches.form.parent_label")}
          inChurch={true}
        />
        <DistrictField
          form={form}
          name="district_id"
          label={t("churches.form.district_label")}
        />

        <div className="flex justify-end pt-2">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting
              ? t("churches.form.btn_saving")
              : mode === "create"
                ? t("churches.form.btn_create")
                : t("churches.form.btn_update")}
          </Button>
        </div>
      </form>
    </Form>
  )
}
