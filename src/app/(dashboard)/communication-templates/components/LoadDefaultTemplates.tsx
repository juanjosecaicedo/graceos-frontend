import { UploadIcon } from 'lucide-react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { EMAIL_TEMPLATES } from '@/lib/email/default-email-templates'
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoadDefaultTemplatesFormData, LoadDefaultTemplatesSchema } from "@/lib/zod-validations";
import { Form } from "@/components/ui/form";
import ChurchField from "@/components/forms/ChurchField";
import { useState } from "react";
import { toast } from "sonner"
import { useQueryClient } from "@tanstack/react-query";
import { communicationTemplatesKeys as keys } from "@/lib/cache/communication-templates-keys";
import { Filters } from "@/types/communicationTemplates";

export default function LoadDefaultTemplates() {
  const form = useForm<LoadDefaultTemplatesFormData>({
    resolver: zodResolver(LoadDefaultTemplatesSchema),
    defaultValues: {
      churchId: undefined
    }
  })

  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false)

  const onSubmit = async (data: LoadDefaultTemplatesFormData) => {
    try {
      setLoading(true)
      const response = await fetch('/api/communication-templates/load-default', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      })
      if (!response.ok) {
        throw new Error('Error al cargar las plantillas por defecto')
      }
      toast.success('Plantillas cargadas con éxito')
      queryClient.invalidateQueries({ queryKey: keys.lists() })
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Error al cargar las plantillas por defecto')
      console.error(
        'Error al cargar las plantillas por defecto:',
        e instanceof Error ? e.message : 'Error desconocido')
      queryClient.invalidateQueries({ queryKey: keys.lists() })

    } finally {
      setIsDialogOpen(false)
      form.reset()
      setLoading(false)
    }
  }

  const [isDialogOpen, setIsDialogOpen] = useState(false)

  return (
    <AlertDialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <AlertDialogTrigger asChild>
        <Button variant='outline'>Cargar plantillas</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <div className="flex justify-center">
            <div
              className='mb-4 flex size-9 items-center justify-center rounded-full bg-primary/10 sm:mx-0 dark:bg-primary/10'>
              <UploadIcon className='size-4.5 text-primary dark:text-sky-400' />
            </div>
          </div>
          <AlertDialogTitle>Cargar plantillas por defecto</AlertDialogTitle>
          <AlertDialogDescription>
            Cargar plantillas por defecto para el sistema. Estas plantillas incluirán:
          </AlertDialogDescription>
          <ol className='text-muted-foreground mt-4 flex list-decimal flex-col gap-2 pl-6 text-sm'>
            {EMAIL_TEMPLATES.map((template, index) => (
              <li key={index}>{template.name}</li>
            ))}
          </ol>
        </AlertDialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-2">
            <ChurchField form={form} name="churchId" label="Selecione un iglesia" />
            <AlertDialogFooter>
              <AlertDialogCancel type="button">Cancelar</AlertDialogCancel>
              <Button
                type='submit'
                disabled={loading}
              >
                {loading ? 'Cargando...' : 'Cargar plantillas'}
              </Button>
            </AlertDialogFooter>
          </form>
        </Form>

      </AlertDialogContent>
    </AlertDialog>
  )
}