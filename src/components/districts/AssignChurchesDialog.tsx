"use client"

import {useEffect} from "react"
import {Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle} from "@/components/ui/dialog"
import {Button} from "@/components/ui/button"
import {useForm} from "react-hook-form"
import { Form } from "@/components/ui/form"
import ChurchMultiSelect from "@/components/forms/ChurchMultiSelect"
import {useAssignDistrictChurches} from "@/hooks/mutations/useAssignDistrictChurches"

export type AssignChurchesForm = {
  churchIds: number[]
}

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  district: { id: number, name: string } | null
  defaultSelectedChurchIds?: number[]
  onAssigned?: () => void
}

export function AssignChurchesDialog({ open, onOpenChange, district, defaultSelectedChurchIds = [], onAssigned }: Props) {
  const form = useForm<AssignChurchesForm>({
    defaultValues: { churchIds: defaultSelectedChurchIds }
  })

  const { assign, isLoading } = useAssignDistrictChurches()

  useEffect(() => {
    form.reset({ churchIds: defaultSelectedChurchIds })
  }, [defaultSelectedChurchIds, district])

  const onSubmit = async (values: AssignChurchesForm) => {
    if (!district) return
    try {
      await assign.mutateAsync({ districtId: district.id, churchIds: values.churchIds || [] })
      onAssigned?.()
      onOpenChange(false)
    } catch (e) {
      // handled by toast in hook
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[520px]">
        <DialogHeader>
          <DialogTitle>Asignar iglesias</DialogTitle>
          <DialogDescription>
            {district ? `Selecciona las iglesias para el distrito "${district.name}"` : 'Selecciona un distrito'}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <ChurchMultiSelect
              form={form}
              name={"churchIds" as any}
              label="Iglesias"
              placeholder="Seleccione iglesias"
              defaultValue={defaultSelectedChurchIds}
            />

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>Cancelar</Button>
              <Button type="submit" disabled={isLoading}>{isLoading ? 'Guardando...' : 'Guardar'}</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
