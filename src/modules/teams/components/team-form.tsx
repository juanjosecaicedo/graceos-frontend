import { useForm } from "react-hook-form"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { ColorSelectField } from "@/components/forms/ColorSelectField"
import ChurchField from "@/components/forms/ChurchField"
import { Spinner } from "@/components/ui/spinner"
import { useTranslation } from "@/context/i18n-context"
import type { CreateTeamData } from "@/modules/teams/types"

interface Props {
  defaultValues?: Partial<CreateTeamData>
  onSubmit: (data: CreateTeamData) => Promise<void>
  isSubmitting?: boolean
  mode: 'create' | 'edit'
}

export default function TeamForm({ defaultValues, onSubmit, isSubmitting, mode }: Props) {
  const { t } = useTranslation()

  const form = useForm<CreateTeamData>({
    defaultValues: {
      name: defaultValues?.name ?? "",
      color: defaultValues?.color ?? "",
      church_id: defaultValues?.church_id,
    },
  })

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4 py-2">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem className="flex flex-col gap-1">
              <FormLabel>{t("teams.form.name_label")}</FormLabel>
              <FormControl>
                <Input placeholder={t("teams.form.name_placeholder")} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <ColorSelectField control={form.control} name="color" label={t("teams.form.color_label")} />
        <ChurchField form={form} name="church_id" label={t("teams.form.church_label")} />
        
        <div className="pt-2">
          <Button type="submit" disabled={isSubmitting} className="w-full">
            {isSubmitting ? (
              <>
                <Spinner data-icon="inline-start" />
                {t("teams.form.submitting")}
              </>
            ) : mode === 'edit' ? (
              t("teams.form.submit_edit")
            ) : (
              t("teams.form.submit_create")
            )}
          </Button>
        </div>
      </form>
    </Form>
  )
}
