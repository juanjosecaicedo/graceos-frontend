'use client'

import { useMemo } from "react"
import { useRouter } from "next/navigation"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { CheckIcon, CopyIcon } from "lucide-react"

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

import {
  CommunicationTemplateFormData,
  communicationTemplatesSchema,
} from "@/lib/zod-validations/communicationTemplates"
import { CommunicationTemplateResource } from "../types"
import { useEntityTypes, useEntityVariables } from "../hooks/useCommunicationTemplatesQueries"
import { useCommunicationTemplatesMutations } from "../hooks/useCommunicationTemplatesMutations"

export interface TemplateFormProps {
  mode: 'create' | 'edit'
  initialData?: CommunicationTemplateResource
}

export function TemplateForm({ mode, initialData }: TemplateFormProps) {
  const router = useRouter()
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
        church_id: undefined,
      }
      : {
        name: '',
        type: 'email',
        subject: '',
        content: '',
        entity_type: '',
        locale: 'es',
        church_id: undefined,
      },
  })

  const { data: entityTypesData } = useEntityTypes()
  const entityTypes = useMemo(() => entityTypesData?.data ?? [], [entityTypesData])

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

  return (
    <div className="flex gap-6">
      {/* Variables panel */}
      <aside className="w-80 shrink-0">
        <p className="mb-3 text-sm font-medium">
          Variables disponibles
          {entityVariablesData && (
            <span className="ml-1 text-muted-foreground">— {entityVariablesData.label}</span>
          )}
        </p>
        <div className="max-h-[60vh] overflow-y-auto space-y-2 pr-1">
          {availableVariables.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Selecciona un tipo de entidad para ver las variables.
            </p>
          ) : (
            availableVariables.map((variable) => (
              <InputGroup key={variable}>
                <InputGroupInput placeholder={`{{${variable}}}`} disabled />
                <InputGroupAddon align="inline-end">
                  <InputGroupButton
                    aria-label="Copiar variable"
                    title={`Copiar {{${variable}}}`}
                    size="icon-xs"
                    onClick={() => copyToClipboard(`{{${variable}}}`)}
                  >
                    {isCopied && valueCopied === `{{${variable}}}` ? <CheckIcon /> : <CopyIcon />}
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
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            {/* Tipo de plantilla */}
            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tipo de plantilla</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccione el tipo de plantilla" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="email">Email</SelectItem>
                      <SelectItem value="whatsapp">Whatsapp</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    Seleccione el canal de comunicación.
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
                  <FormLabel>Tipo de entidad</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccione el tipo de entidad" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {entityTypes.map((entity) => (
                        <SelectItem key={entity.key} value={entity.key}>
                          {entity.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    Define qué variables estarán disponibles en el panel lateral.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Nombre */}
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre</FormLabel>
                  <FormControl>
                    <Input placeholder="Ej: Invitación a evento" {...field} />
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
                    <FormLabel>Asunto del correo</FormLabel>
                    <FormControl>
                      <Input placeholder="Ej: Hola {{name}}, tienes una invitación" {...field} />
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
                  <FormLabel>Contenido</FormLabel>
                  <FormControl>
                    <Textarea
                      rows={18}
                      placeholder="<p>Hola {{name}}, ...</p>"
                      className="font-mono text-sm"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Usa HTML para email o texto plano para Whatsapp. Inserta variables con el formato{" "}
                    <code className="bg-muted px-1 rounded text-xs">{"{{variable}}"}</code>.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Idioma */}
            <FormField
              control={form.control}
              name="locale"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Idioma</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccione el idioma" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="es">Español</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Iglesia */}
            <ChurchField form={form} name="church_id" label="Iglesia" />

            <div className="flex justify-end gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push('/communication-templates')}
                disabled={isPending}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending
                  ? 'Guardando...'
                  : mode === 'edit'
                    ? 'Actualizar plantilla'
                    : 'Crear plantilla'}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  )
}
