"use client"

import { useEffect, useMemo } from "react"
import { useRouter } from "next/navigation"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { CheckIcon, CopyIcon, Sparkles } from "lucide-react"

import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"
import ChurchField from "@/components/forms/ChurchField"
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard"
import { Spinner } from "@/components/ui/spinner"
import { useTranslation } from "@/context/i18n-context"

import {
  CommunicationTemplateFormData,
  communicationTemplatesSchema,
} from "@/modules/communication-templates/validations"
import { CommunicationTemplateResource } from "../types"
import { useCommunicationTemplateKeys, useEntityTypes, useEntityVariables } from "../hooks/useCommunicationTemplatesQueries"
import { useCommunicationTemplatesMutations } from "../hooks/useCommunicationTemplatesMutations"

export interface TemplateFormProps {
  mode: 'create' | 'edit'
  initialData?: CommunicationTemplateResource
}

export function TemplateForm({ mode, initialData }: TemplateFormProps) {
  const router = useRouter()
  const { t } = useTranslation()
  const { create, update } = useCommunicationTemplatesMutations()
  const { copyToClipboard, isCopied, valueCopied } = useCopyToClipboard()

  const form = useForm<CommunicationTemplateFormData>({
    resolver: zodResolver(communicationTemplatesSchema),
    defaultValues: mode === 'edit' && initialData
      ? {
        name: initialData.attributes.name,
        type: initialData.attributes.type,
        subject: initialData.attributes.subject ?? '',
        content: initialData.attributes.content,
        entity_type: initialData.attributes.entity_type,
        locale: initialData.attributes.locale,
        key: initialData.attributes.key ?? '',
        church_id: initialData.attributes.church_id ?? undefined,
      }
      : {
        name: '',
        type: 'email',
        subject: '',
        content: '',
        entity_type: '',
        locale: 'es',
        key: '',
        church_id: undefined,
      },
  })

  const { data: entityTypesData } = useEntityTypes()
  const entityTypes = useMemo(() => entityTypesData?.data ?? [], [entityTypesData])

  const { data: templateKeysData } = useCommunicationTemplateKeys()
  const templateKeys = useMemo(() => templateKeysData?.data ?? [], [templateKeysData])

  const entity_type = useWatch({ control: form.control, name: 'entity_type' })
  const isWhatsapp = useWatch({ control: form.control, name: 'type' }) === 'whatsapp'

  const { data: entityVariablesData } = useEntityVariables(entity_type || null)
  const availableVariables = useMemo(() => {
    if (!entityVariablesData) return []
    return [...entityVariablesData.columns, ...entityVariablesData.custom_variables]
  }, [entityVariablesData])

  const handleSubmit = async (data: CommunicationTemplateFormData) => {
    try {
      if (mode === 'edit' && initialData) {
        await update.mutateAsync({ id: initialData.id, ...data })
      } else {
        await create.mutateAsync(data)
      }
      router.push('/communication-templates')
    } catch {
      // errors already handled by mutation's onError (toast)
    }
  }

  const isPending = create.isPending || update.isPending

  useEffect(() => {
    const value = form.watch('key')
    if (!value) {
      form.setValue('entity_type', '')
      return
    }

    const templateKey = templateKeys.find((key) => key.key === value)
    if (templateKey) {
      form.setValue('entity_type', templateKey.entity_type)
    }

  }, [
    form.watch('key')
  ])

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      {/* Variables panel */}
      <aside className="w-full lg:w-80 shrink-0 border border-border/80 rounded-xl p-4 bg-muted/20 flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <div className="size-7 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Sparkles className="size-3.5" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-foreground">
              {t("communication_templates.form.available_variables") || "Variables disponibles"}
            </h4>
            {entityVariablesData && (
              <span className="text-[11px] text-muted-foreground font-mono truncate block">
                {entityVariablesData.label}
              </span>
            )}
          </div>
        </div>

        <div className="max-h-[60vh] overflow-y-auto space-y-2 pr-1">
          {availableVariables.length === 0 ? (
            <p className="text-xs text-muted-foreground font-mono p-2 text-center border border-dashed rounded-lg">
              {t("communication_templates.form.no_variables") || "Selecciona un tipo de entidad para ver sus variables dinámicas."}
            </p>
          ) : (
            availableVariables.map((variable) => (
              <InputGroup key={variable}>
                <InputGroupInput placeholder={`{{${variable}}}`} disabled className="font-mono text-xs" />
                <InputGroupAddon align="inline-end">
                  <InputGroupButton
                    aria-label="Copiar variable"
                    title={`Copiar {{${variable}}}`}
                    size="icon-xs"
                    onClick={() => copyToClipboard(`{{${variable}}}`)}
                  >
                    {isCopied && valueCopied === `{{${variable}}}` ? <CheckIcon className="size-3 text-emerald-500" /> : <CopyIcon className="size-3" />}
                  </InputGroupButton>
                </InputGroupAddon>
              </InputGroup>
            ))
          )}
        </div>
      </aside>

      {/* Form */}
      <div className="flex-1">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="flex flex-col gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Tipo de plantilla */}
              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-semibold">
                      {t("communication_templates.form.type_label") || "Tipo de plantilla"}
                    </FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="text-xs">
                          <SelectValue placeholder="Seleccione el tipo de plantilla" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="email" className="text-xs">Email (HTML)</SelectItem>
                        <SelectItem value="whatsapp" className="text-xs">Whatsapp (Texto)</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormDescription className="text-[11px]">
                      {t("communication_templates.form.type_desc") || "Canal de distribución del mensaje."}
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="key"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-semibold">
                      {t("communication_templates.form.key_label") || "Llave"}
                    </FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="text-xs">
                          <SelectValue placeholder="Seleccione la llave" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {templateKeys.map((key) => (
                          <SelectItem key={key.key} value={key.key} className="text-xs">
                            {key.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormDescription className="text-[11px]">
                      {t("communication_templates.form.key_desc") || "Llave de la plantilla."}
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Tipo de entidad */}
              <FormField
                control={form.control}
                name="entity_type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-semibold">
                      {t("communication_templates.form.entity_type_label") || "Tipo de entidad"}
                    </FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="text-xs">
                          <SelectValue placeholder="Seleccione el tipo de entidad" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {entityTypes.map((entity) => (
                          <SelectItem key={entity.key} value={entity.key} className="text-xs">
                            {entity.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormDescription className="text-[11px]">
                      {t("communication_templates.form.entity_type_desc") || "Define las variables en el panel lateral."}
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Nombre */}
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-semibold">
                    {t("communication_templates.form.name_label") || "Nombre de la plantilla"}
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder={t("communication_templates.form.name_placeholder") || "Ej: Confirmación de registro a evento"}
                      className="text-xs"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Asunto (solo email) */}
            {!isWhatsapp && (
              <FormField
                control={form.control}
                name="subject"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-semibold">
                      {t("communication_templates.form.subject_label") || "Asunto del correo"}
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder={t("communication_templates.form.subject_placeholder") || "Ej: Hola {{name}}, confirmamos tu registro"}
                        className="text-xs font-mono"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            {/* Contenido */}
            <FormField
              control={form.control}
              name="content"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-semibold">
                    {t("communication_templates.form.content_label") || "Contenido de la plantilla"}
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      rows={14}
                      placeholder="<p>Hola {{name}}, ...</p>"
                      className="font-mono text-xs bg-muted/20 leading-relaxed"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription className="text-[11px]">
                    {t("communication_templates.form.content_desc") || "Inserta variables dinámicas con el formato {{variable}}."}
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Idioma */}
              <FormField
                control={form.control}
                name="locale"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-semibold">
                      {t("communication_templates.form.locale_label") || "Idioma"}
                    </FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="text-xs">
                          <SelectValue placeholder="Seleccione el idioma" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="es" className="text-xs">Español (es)</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Iglesia */}
              <ChurchField form={form} name="church_id" label={t("communication_templates.form.church_label") || "Iglesia"} />
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t border-border/60">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => router.push('/communication-templates')}
                disabled={isPending}
              >
                {t("communication_templates.form.btn_cancel") || "Cancelar"}
              </Button>
              <Button type="submit" size="sm" disabled={isPending}>
                {isPending && <Spinner data-icon="inline-start" />}
                {isPending
                  ? t("communication_templates.form.btn_saving") || "Guardando..."
                  : mode === 'edit'
                    ? t("communication_templates.form.btn_update") || "Actualizar plantilla"
                    : t("communication_templates.form.btn_create") || "Crear plantilla"}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  )
}
