"use client"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { CopyPlusIcon, Plus, Trash2 } from "lucide-react"
import { useFieldArray, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { IncomeMultipleFormData, incomeMultipleSchema } from "@/modules/incomes/validations"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Check, ChevronsUpDown } from "lucide-react"
import { cn } from "@/lib/utils"
import { useEffect, useId, useState } from "react"
import { useToast } from "@/hooks/use-toast"
import DateField from "@/components/forms/DateField"
import ChurchField from "@/components/forms/ChurchField"
import MemberField from "@/components/forms/MemberField"
import PriceField from "@/components/forms/PriceField"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useIncomesMutations } from "@/modules/incomes/hooks/useIncomesMutations"

export default function FormMultiple() {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [incomeCategories, setIncomeCategories] = useState<{ id: number, name: string }[]>([])
  const [categoryOpen, setCategoryOpen] = useState(false)
  const comboboxId = useId()
  const [loading, setLoading] = useState<boolean>(false)
  const { toast } = useToast()
  const { createMultiple } = useIncomesMutations()

  const form = useForm<IncomeMultipleFormData>({
    resolver: zodResolver(incomeMultipleSchema),
    defaultValues: {
      name: "",
      churchId: undefined,
      categoryId: undefined,
      incomes: [{ donor: "", memberId: undefined, amount: 0, date: new Date() }]
    }
  })

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "incomes"
  })

  const fetchIncomeCategories = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams({
        perPage: "100",
      })

      const response = await fetch(`/api/finances/incomes/categories?${params}`)
      if (!response.ok) {
        throw new Error('Error al obtener las categorías de ingresos')
      }
      const data = await response.json()
      if (data.error) {
        throw new Error(data.error)
      }
      setIncomeCategories(data.data)
    } catch (e) {
      toast({
        title: 'Error',
        description: e instanceof Error ? e.message : 'Error desconocido al obtener las categorías de ingresos',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (isDialogOpen) {
      fetchIncomeCategories()
    }
  }, [isDialogOpen])

  const onSubmit = async (data: IncomeMultipleFormData) => {
    try {
      setLoading(true)
      await createMultiple.mutateAsync(data)
      form.reset()
      setIsDialogOpen(false)
    } catch (e) {
      toast({
        title: 'Error',
        description: e instanceof Error ? e.message : 'Error desconocido al guardar los ingresos',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogTrigger asChild>
          <Button variant="outline">
            <CopyPlusIcon className="mr-2 h-4 w-4" />
            Crear múltiples ingresos
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Crear múltiples ingresos</DialogTitle>
            <DialogDescription>
              Registra múltiples ingresos de una sola vez con la misma categoría
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nombre del Grupo</FormLabel>
                      <FormControl>
                        <Input placeholder="Ej: Diezmos Domingo 20/11" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <ChurchField
                  form={form}
                  name="churchId"
                  label="Iglesia"
                  placeholder="Seleccionar Iglesia"
                />

                <FormField
                  control={form.control}
                  name="categoryId"
                  render={({ field }) => (
                    <FormItem className="flex flex-col justify-between">
                      <FormLabel>Categoría</FormLabel>
                      <Popover open={categoryOpen} onOpenChange={setCategoryOpen}>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant="outline"
                              role="combobox"
                              aria-expanded={categoryOpen}
                              aria-controls={comboboxId}
                              className={cn(
                                "w-full justify-between",
                                !field.value && "text-muted-foreground"
                              )}
                            >
                              {field.value
                                ? incomeCategories.find(
                                  (category) => category.id === field.value
                                )?.name
                                : "Seleccionar Categoría"}
                              <ChevronsUpDown className="opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent id={comboboxId} className="w-[220px] p-0">
                          <Command>
                            <CommandInput
                              placeholder="Buscar categoria..."
                              className="h-9"
                            />
                            <CommandList>
                              <CommandEmpty>
                                No se encontraron categorías.
                              </CommandEmpty>
                              <CommandGroup>
                                {incomeCategories.map((category) => (
                                  <CommandItem
                                    value={category.name}
                                    key={category.id}
                                    onSelect={() => {
                                      form.setValue("categoryId", category.id)
                                    }}
                                  >
                                    {category.name}
                                    <Check
                                      className={cn(
                                        "ml-auto",
                                        category.id === field.value
                                          ? "opacity-100"
                                          : "opacity-0"
                                      )}
                                    />
                                  </CommandItem>
                                ))}
                              </CommandGroup>
                            </CommandList>
                          </Command>
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="border rounded-lg p-4">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold">Ingresos</h3>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => append({ donor: "", memberId: undefined, amount: 0, date: new Date() })}
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Agregar Ingreso
                  </Button>
                </div>

                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Donante / Miembro</TableHead>
                        <TableHead>Monto</TableHead>
                        <TableHead>Fecha</TableHead>
                        <TableHead className="w-[50px]"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {fields.map((field, index) => (
                        <TableRow key={field.id}>
                          <TableCell>
                            <div>
                              <div className="flex gap-2 items-center">
                                <FormField
                                  control={form.control}
                                  name={`incomes.${index}.donor`}
                                  render={({ field }) => (
                                    <FormItem>
                                      <FormControl>
                                        <Input placeholder="Nombre del donante" {...field} />
                                      </FormControl>
                                    </FormItem>
                                  )}
                                />
                                <span className="text-xs text-muted-foreground font-[cursive]">O</span>
                                <MemberField
                                  form={form}
                                  name={`incomes.${index}.memberId`}
                                  label=""
                                  placeholder="Seleccionar Miembro"
                                  churchId={form.watch("churchId")}
                                  className="space-y-0"
                                />

                              </div>
                              {form.formState.errors.incomes?.[index]?.donor && (
                                <p className="text-sm text-red-600 mt-1">
                                  {form.formState.errors.incomes[index]?.donor?.message}
                                </p>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <PriceField
                              form={form}
                              name={`incomes.${index}.amount`}
                              label=""
                              placeholder="0.00"
                            />
                          </TableCell>
                          <TableCell>
                            <DateField
                              form={form}
                              name={`incomes.${index}.date`}
                              label=""
                              placeholder="Seleccione fecha"
                            />
                          </TableCell>
                          <TableCell>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => remove(index)}
                              disabled={fields.length === 1}
                            >
                              <Trash2 className="h-4 w-4 text-red-500" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  <div className="mt-3 text-sm bg-yellow-100 rounded-md p-2 text-yellow-950">
                    Ingrese el nombre del donante o seleccione un miembro del sistema.
                  </div>
                </div>
              </div>

              <DialogFooter className="flex items-center">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsDialogOpen(false)
                    form.reset()
                  }}
                >
                  Cancelar
                </Button>
                <Button type="submit" disabled={loading || form.formState.isSubmitting}>
                  {loading || form.formState.isSubmitting ? "Guardando..." : "Guardar Ingresos"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  )
}