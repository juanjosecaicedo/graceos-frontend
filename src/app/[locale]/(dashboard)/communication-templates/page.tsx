'use client'

import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { PERMISSIONS } from "@/lib/permissions";
import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import {
  BookTextIcon,
  CheckIcon,
  CopyIcon,
  InfoIcon,
  LucideProps,
  MailsIcon,
  MessageCircleIcon,
  Plus,
  RefreshCw
} from "lucide-react";
import { DataTable } from "@/components/data-table";
import { useEffect, useMemo, useState } from "react";
import { Filters, CommunicationTemplate } from "@/types/communicationTemplates";
import { PermissionGuard, usePermissions } from "@/components/auth/permission-guard";
import {
  Dialog,
  DialogContent,
  DialogDescription, DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog";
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
import { useForm } from "react-hook-form";
import {
  CommunicationTemplateFormData,
  communicationTemplatesSchema
} from "@/lib/zod-validations/communicationTemplates";
import { zodResolver } from "@hookform/resolvers/zod";
import { Textarea } from "@/components/ui/textarea";
import { useCommunicationTemplateMutations } from "@/hooks/mutations/useCommunicationTemplateMutations";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TemplateProcessor } from "@/lib/templateProcessor";
import { useCommunicationTemplates } from "@/hooks/queries/useCommunicationTemplates";
import ChurchField from "@/components/forms/ChurchField";
import { Badge } from "@/components/ui/badge";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import Link from "next/link";
import LoadDefaultTemplates from "@/app/[locale]/(dashboard)/communication-templates/components/LoadDefaultTemplates";
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { handleGenericFilterChange } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";

export default function CommunicationTemplates() {

  const [filtersData, setFiltersData] = useState<Filters>({
    search: '',
    churchId: undefined,
    page: 1,
    perPage: 10,
  })

  const permissions = usePermissions()
  const canEdit = permissions.hasPermission(PERMISSIONS.COMMUNICATION_TEMPLATES.EDIT)
  const canDelete = permissions.hasPermission(PERMISSIONS.COMMUNICATION_TEMPLATES.DELETE)

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedTemplate, setSelectedTemplate] = useState<CommunicationTemplate | null>(null)

  const form = useForm<CommunicationTemplateFormData>({
    resolver: zodResolver(communicationTemplatesSchema),
    defaultValues: {
      name: '',
      churchId: undefined,
      type: 'email',
      subject: '',
      content: '',
      entityType: '',
      locale: 'es',
    },
  })

  const { create, update, destroy, isLoading: mutationLoading } = useCommunicationTemplateMutations()
  const handleEdit = async (data: CommunicationTemplate) => {
    setSelectedTemplate(data)
    setIsDialogOpen(true)
    form.reset({
      name: data.name,
      churchId: data.churchId || undefined,
      type: data.type,
      subject: data.subject || undefined,
      content: data.content,
      entityType: data.entityType,
      locale: data.locale,
    })
  }
  const handleDelete = async (id: number | string) => {
    try {
      await destroy.mutateAsync(id)
    } catch (e) {
      console.error(e)
    }
  }


  const { data: templateData, isLoading } = useCommunicationTemplates(filtersData)
  const templates = useMemo(() => templateData?.data || [], [templateData])
  const pagination = useMemo(() => ({
    page: templateData?.page || 1,
    pageSize: templateData?.perPage || 10,
    total: templateData?.total || 0,
  }), [templateData])

  const entitiesInfo = TemplateProcessor.getAllEntitiesInfo()
  const columns: ColumnDef<CommunicationTemplate>[] = [
    {
      accessorKey: "name",
      header: "Nombre",
    },
    {
      accessorKey: 'church',
      header: 'Iglesia',
      cell: ({ row }) => {
        const { church } = row.original
        return (
          <Badge variant="outline" className="text-nowrap">{church?.name}</Badge>
        )
      }
    },
    {
      accessorKey: "type",
      header: "Tipo de plantilla",
      cell: ({ row }) => {
        const { type } = row.original
        const r: {
          label: string,
          icon: React.ForwardRefExoticComponent<Omit<LucideProps, "ref"> & React.RefAttributes<SVGSVGElement>>,
          variant: "outline" | "secondary" | "default" | "destructive" | null | undefined
        } = type === 'email' ? { label: 'Email', icon: MailsIcon, variant: 'outline' } : {
          label: 'Whatsapp',
          icon: MessageCircleIcon,
          variant: 'secondary'
        }
        return (
          <div className="flex flex-wrap gap-2 items-center">
            <Badge variant={r.variant}>
              <span className="mr-1">{r.label}</span>
              <r.icon size={16} />
            </Badge>
          </div>
        )
      }
    },
    {
      accessorKey: "subject",
      header: "Asunto",
    },
    {
      accessorKey: "content",
      header: "Contenido",
      cell: ({ row }) => {
        const { content, name } = row.original
        return (
          <div>
            <Tooltip>
              <TooltipTrigger asChild>
                <p className="max-w-[14rem] truncate cursor-pointer">
                  {content}
                </p>
              </TooltipTrigger>
              <TooltipContent className='max-w-72 py-3 text-pretty'>
                <div className='space-y-1'>
                  <div className='flex items-center gap-2'>
                    <InfoIcon className='size-4' />
                    <p className='text-sm font-bold'>{name}</p>
                  </div>
                  <p className="max-h-72 overflow-y-auto overflow-x-hidden">
                    {content}
                  </p>
                </div>
              </TooltipContent>
            </Tooltip>
          </div>
        )
      }
    },
    {
      accessorKey: "locale",
      header: "Idioma",
    },
    {
      accessorKey: "entityType",
      header: "Tipo de entidad",
      cell: ({ row }) => {
        const { entityType } = row.original
        return (
          <div className="flex flex-wrap gap-2 items-center">
            <Badge variant="secondary">
              {entitiesInfo.find(e => e.entityType === entityType)?.label || (
                <span className="text-destructive">No definido</span>
              )}
            </Badge>
          </div>
        )
      }
    },
    {
      accessorKey: "createdAt",
      header: "Creado",
    },
    {
      accessorKey: "updatedAt",
      header: "Actualizado",
    }
  ]

  const resetForm = () => {
    form.reset({
      name: '',
      type: 'email',
      subject: '',
      content: '',
      locale: 'es',
      entityType: '',
      churchId: undefined
    })
  }

  const handleSubmit = async (data: CommunicationTemplateFormData) => {
    try {
      if (selectedTemplate) {
        await update.mutateAsync({
          id: selectedTemplate.id,
          ...data
        })
      } else {
        await create.mutateAsync(data)
      }
      form.reset()
      setIsDialogOpen(false)
      setSelectedTemplate(null)
    } catch (e) {
      console.error(e)
    }
  }

  const loading = mutationLoading || isLoading
  const type = form.getValues('type') == "whatsapp";
  const [availableVariables, setAvailableVariables] = useState<string[]>([])
  const [entity, setEntity] = useState<string | null>(null)
  const entityType = form.watch('entityType')

  useEffect(() => {
    if (!entityType) {
      return
    }

    const entity = TemplateProcessor.getAllEntitiesInfo().find(e => e.entityType === form.getValues('entityType'))
    if (entity) {
      const variables = [...entity.columns, ...entity.variables]
      setEntity(entity.label)
      setAvailableVariables(variables)
    }
  }, [entityType])


  const { copyToClipboard, isCopied, valueCopied } = useCopyToClipboard()

  return (
    <LayoutPage
      permission_view={PERMISSIONS.COMMUNICATION_TEMPLATES.VIEW}
      breadcrumbs={[
        { label: "Plantillas de comunicación" },
      ]}
      title="Plantillas de comunicación"
      description="Gestión de plantillas de comunicación"
    >
      <DataTable
        columns={columns}
        data={templates}
        searchPlaceholder="Buscar nombre..."
        onSearchChange={(value) => {
          setFiltersData(prev => ({
            ...prev,
            search: value,
            page: 1,
          }))
        }}
        filters={[]}
        pagination={{
          page: pagination.page,
          pageSize: pagination.pageSize,
          total: pagination.total,
          onPageChange: (page) => {
            handleGenericFilterChange('page', page, setFiltersData)
          },
          onPageSizeChange: (pageSize) => {
            handleGenericFilterChange('perPage', pageSize, setFiltersData)
          }
        }}
        loading={loading}
        onEdit={canEdit ? handleEdit : undefined}
        onDelete={canDelete ? handleDelete : undefined}
        showConfirmOnDelete={true}
        onChangeChurch={(value) => {
          handleGenericFilterChange('churchId', value, setFiltersData)
        }}
        toolbar={
          <PermissionGuard permissions={[PERMISSIONS.DISTRICTS.CREATE]}>
            <LoadDefaultTemplates />
            <Button variant="outline" asChild>
              <Link href="/communication-templates/docs" className="flex items-center gap-2">
                <BookTextIcon size={16} /> <span>Documentación</span>
              </Link>
            </Button>
            <Button variant="outline" onClick={() => {
              handleGenericFilterChange('churchId', undefined, setFiltersData)
            }}>
              <RefreshCw size={16} /> <span>Limpiar</span>
            </Button>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button
                  onClick={() => {
                    setSelectedTemplate(null)
                    resetForm()
                  }}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Nuevo Plantilla
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[70rem] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>{selectedTemplate ? "Editar Plantilla" : "Crear Nueva Plantilla"}</DialogTitle>
                  <DialogDescription>
                    {selectedTemplate
                      ? "Actualiza los datos de la Plantilla seleccionada."
                      : "Ingresa los datos de la nueva plantilla."}
                  </DialogDescription>
                </DialogHeader>
                <div className="flex gap-4">
                  <div className="w-[40%]] pl-2">
                    <p className="mb-5">Variables disponibles {entity}</p>
                    <div className="max-h-[50vh] overflow-y-auto overflow-x-hidden">
                      {availableVariables.map((variable, key) => (
                        <InputGroup key={key} className="mb-2">
                          <InputGroupInput placeholder={`{{${variable}}}`} disabled />
                          <InputGroupAddon align="inline-end">
                            <InputGroupButton
                              aria-label="Copiar"
                              title="Copiar"
                              size="icon-xs"
                              onClick={() => {
                                copyToClipboard(`{{${variable}}}`)
                              }}
                            >
                              {(isCopied && valueCopied == `{{${variable}}}`) ? <CheckIcon /> : <CopyIcon />}
                            </InputGroupButton>
                          </InputGroupAddon>
                        </InputGroup>
                      ))}
                    </div>
                  </div>
                  <div className="w-[75%]">
                    <Form {...form}>
                      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-2">
                        <FormField
                          control={form.control}
                          name="type"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Tipo de Plantilla</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Seleccione el tipo de plantilla" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="email">Email</SelectItem>
                                  <SelectItem value="whatsapp">Whatsapp</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormDescription>
                                Seleccione el tipo de plantilla de comunicación.
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="entityType"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Tipo de Entidad</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Selecciones el tipo de entidad" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {entitiesInfo.map((entity, key) => (
                                    <SelectItem key={key} value={entity.entityType}>{entity.label}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormDescription>
                                Seleccione el tipo de entidad.
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="name"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Nombre</FormLabel>
                              <FormControl>
                                <Input placeholder="Plantilla de feliz cumpleaños" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="subject"
                          disabled={type}
                          render={({ field }) => (
                            <FormItem className={` ${type ? 'hidden' : ''}`}>
                              <FormLabel>Asunto</FormLabel>
                              <FormControl>
                                <Input placeholder="Hola {{name}}" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="content"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Html</FormLabel>
                              <FormControl>
                                <Textarea
                                  rows={20}
                                  placeholder="<p>Hola {{name}}</p>"
                                  {...field}
                                />
                              </FormControl>
                              <FormDescription>
                                Agrega el contenido HTML de la plantilla de comunicación.
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="locale"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Idioma</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Selecione el idioma" />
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
                        <div className="mt-2">
                          <ChurchField form={form} name="churchId" label="Iglesia" />
                        </div>
                        <DialogFooter>
                          <Button type="submit" disabled={form.formState.isSubmitting}>
                            {form.formState.isSubmitting
                              ? "Guardando..."
                              : selectedTemplate
                                ? "Actualizar plantilla de comunicación"
                                : "Crear plantilla de comunicación"}
                          </Button>
                        </DialogFooter>
                      </form>
                    </Form>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </PermissionGuard>
        }
      />
    </LayoutPage>
  )
}
