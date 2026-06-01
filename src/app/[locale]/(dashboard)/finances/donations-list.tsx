import { Dispatch, SetStateAction, useEffect, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/data-table";
import { PermissionGuard, usePermissions } from "@/components/auth/permission-guard";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CalendarIcon, Check, ChevronsUpDown, DollarSign, Plus, TrendingDown, TrendingUp } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { DonationFormData, donationSchema } from "@/lib/validations";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn, formatPrice } from "@/lib/utils";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { CampaignResource } from "@/app/[locale]/(dashboard)/finances/donations";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface InlineMemberData {
  first_name: string
  last_name: string
  email: string
  phone: string
}

interface DonationAttributes {
  amount: string
  date: string
  donor: string
  note: string
  type: string
  campaign_id: number
  member_id: number | null
  memebr?: { data: InlineMemberData }
  created_at: string
  updated_at: string
}

interface DonationResource {
  id: string
  type: string
  attributes: DonationAttributes
}

interface MemberAttributes {
  name: string
  email: string
  color: string
}

interface MemberResource {
  id: string
  type: string
  attributes: MemberAttributes
}

interface Props {
  setReload: Dispatch<SetStateAction<number>>
  campaigns: CampaignResource[]
  setReloadState: Dispatch<SetStateAction<number>>
}

export default function DonationsList({ setReload, campaigns, setReloadState }: Props) {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [donations, setDonations] = useState<DonationResource[]>([])
  const [loading, setLoading] = useState<boolean>(false)
  const [current_page, setCurrentPage] = useState(1)
  const [per_page, setPerPage] = useState(10)
  const [total, setTotal] = useState(0)
  const [total_donations_amount, setTotalDonationsAmount] = useState(0)
  const [monthly_income, setMonthlyIncome] = useState(0)
  const [members, setMembers] = useState<MemberResource[]>([])
  const [selectedDonation, setSelectedDonation] = useState<DonationResource | null>(null)
  const permissions = usePermissions()
  const can_edit = permissions.hasPermission("edit_donations")
  const can_delete = permissions.hasPermission("delete_donations")

  const { toast } = useToast()

  const columns: ColumnDef<DonationResource>[] = [
    {
      accessorKey: "campaign",
      header: "Campaña",
      cell: ({ row }) => {
        const campaign_id = row.original.attributes.campaign_id
        const campaign = campaigns.find((c) => Number(c.id) === campaign_id)
        return (
          <span className="text-sm text-gray-500">
            {campaign ? campaign.attributes.name : `Campaña #${campaign_id}`}
          </span>
        )
      }
    },
    {
      accessorKey: "date",
      header: "Fecha",
      cell: ({ row }) => (
        <span className="text-sm text-gray-500">
          {new Date(row.original.attributes.date).toLocaleDateString("es-ES", {
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
          })}
        </span>
      )
    },
    {
      accessorKey: "donor",
      header: "Donante",
      cell: ({ row }) => {
        const { donor, memebr } = row.original.attributes
        const inline = memebr?.data
        if (inline) {
          const full_name = `${inline.first_name} ${inline.last_name}`
          return (
            <div className="flex gap-2 items-center">
              <Avatar>
                <AvatarFallback>
                  {inline.first_name[0]}{inline.last_name[0]}
                </AvatarFallback>
              </Avatar>
              <div>
                <div className="font-medium">{full_name}</div>
                <div className="text-xs text-gray-500">{inline.email}</div>
              </div>
            </div>
          )
        }
        return <span className="text-sm font-medium">{donor || "Anónimo"}</span>
      }
    },
    {
      accessorKey: "amount",
      header: "Monto",
      cell: ({ row }) => (
        <span className="font-medium text-green-600">
          +{formatPrice(row.original.attributes.amount)}
        </span>
      )
    },
    {
      accessorKey: "type",
      header: "Tipo",
      cell: ({ row }) => {
        const type_map: Record<string, string> = {
          anonymous: "Anónimo",
          identified: "Identificado",
          member: "Miembro",
        }
        return (
          <span className="text-sm text-gray-500">
            {type_map[row.original.attributes.type] ?? row.original.attributes.type}
          </span>
        )
      }
    },
    {
      accessorKey: "metadata",
      header: "Metadatos",
      cell: ({ row }) => {
        const { created_at, updated_at } = row.original.attributes
        return (
          <div className="text-xs text-gray-500">
            <div>Creado: {created_at}</div>
            <div>Actualizado: {updated_at}</div>
          </div>
        )
      }
    }
  ]

  const fetchDonations = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams({
        per_page: per_page.toString(),
        page: current_page.toString(),
        ...(searchTerm && { search: searchTerm }),
      })
      const response = await fetch(`/api/finances/donations?${params}`)
      if (!response.ok) throw new Error("Error al obtener las donaciones")
      const json = await response.json()
      setDonations(json.data || [])
      setTotal(json.meta?.total || 0)
      setTotalDonationsAmount(json.meta?.total_donations || 0)
      setMonthlyIncome(json.meta?.monthly_income || 0)
      setReload(Math.random())
      setReloadState(Math.random())
    } catch (e) {
      toast({
        title: "Error",
        description: e instanceof Error ? e.message : "Error al obtener las donaciones",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const fetchMembers = async () => {
    try {
      const response = await fetch("/api/finances/members")
      if (!response.ok) throw new Error("Error al obtener los miembros")
      const json = await response.json()
      setMembers(json.data || [])
    } catch {
      // no bloquear la carga si los miembros fallan
    }
  }

  useEffect(() => {
    fetchDonations()
  }, [current_page, per_page, searchTerm])

  useEffect(() => {
    fetchMembers()
  }, [])

  const form = useForm<DonationFormData>({
    resolver: zodResolver(donationSchema),
    defaultValues: {
      amount: "",
      donor: "",
      note: "",
      date: new Date(),
      type: "anonymous" as const,
      campaign_id: undefined as unknown as number,
      member_id: null,
    }
  })

  const onSubmit = async (data: DonationFormData) => {
    try {
      setLoading(true)
      const payload = {
        amount: parseFloat(data.amount),
        date: format(data.date, "yyyy-MM-dd"),
        donor: data.donor,
        note: data.note,
        type: data.type,
        campaign_id: data.campaign_id,
        member_id: data.member_id,
      }

      if (!selectedDonation) {
        const response = await fetch("/api/finances/donations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        })
        if (!response.ok) {
          const err = await response.json()
          throw new Error(err?.message || "Error al crear el donativo")
        }
      } else {
        const response = await fetch(`/api/finances/donations/${selectedDonation.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        })
        if (!response.ok) {
          const err = await response.json()
          throw new Error(err?.message || "Error al actualizar el donativo")
        }
      }

      await fetchDonations()
      form.reset()
    } catch (e) {
      toast({
        title: "Error",
        description: e instanceof Error ? e.message : "Error al guardar el donativo",
        variant: "destructive",
      })
    } finally {
      setIsDialogOpen(false)
      setSelectedDonation(null)
      setLoading(false)
    }
  }

  const handleEdit = (donation: DonationResource) => {
    setSelectedDonation(donation)
    form.reset({
      amount: donation.attributes.amount,
      donor: donation.attributes.donor,
      date: new Date(donation.attributes.date),
      campaign_id: donation.attributes.campaign_id,
      member_id: donation.attributes.member_id,
      note: donation.attributes.note,
      type: (donation.attributes.type as "anonymous" | "identified") || "anonymous",
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (id: string | number) => {
    try {
      setLoading(true)
      const response = await fetch(`/api/finances/donations/${id}`, {
        method: "DELETE",
      })
      if (!response.ok) {
        const err = await response.json()
        throw new Error(err?.message || "Error al eliminar el donativo")
      }
      toast({ title: "Donativo eliminado", description: "El donativo se ha eliminado correctamente." })
      await fetchDonations()
    } catch (e) {
      toast({
        title: "Error",
        description: e instanceof Error ? e.message : "Error al eliminar",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
      setSelectedDonation(null)
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Donaciones del Mes</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {formatPrice(monthly_income)}
            </div>
            <p className="text-xs text-muted-foreground">Ingresos del mes en curso</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Recaudado</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {formatPrice(total_donations_amount)}
            </div>
            <p className="text-xs text-muted-foreground">{total} donativo{total !== 1 ? "s" : ""} registrado{total !== 1 ? "s" : ""}</p>
          </CardContent>
        </Card>
      </div>

      <DataTable
        columns={columns}
        data={donations}
        searchKey="donor"
        searchPlaceholder="Buscar por donante..."
        filters={[]}
        loading={loading}
        onEdit={can_edit ? handleEdit : undefined}
        onDelete={can_delete ? handleDelete : undefined}
        onRefresh={fetchDonations}
        pagination={{
          page: current_page,
          pageSize: per_page,
          total: total,
          onPageChange: setCurrentPage,
          onPageSizeChange: (size) => setPerPage(size),
        }}
        toolbar={
          <PermissionGuard permissions={["create_donations"]}>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button
                  onClick={() => {
                    setSelectedDonation(null)
                    form.reset()
                  }}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Nuevo Donativo
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>{selectedDonation ? "Editar Donativo" : "Crear Nuevo Donativo"}</DialogTitle>
                  <DialogDescription>
                    {selectedDonation
                      ? "Actualiza los datos del donativo."
                      : "Ingresa los datos del nuevo donativo."}
                  </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)}>
                    <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2">
                      <FormField
                        control={form.control}
                        name="campaign_id"
                        render={({ field }) => (
                          <FormItem className="flex flex-col">
                            <FormLabel>Campaña</FormLabel>
                            <Popover>
                              <PopoverTrigger asChild>
                                <FormControl>
                                  <Button
                                    variant="outline"
                                    role="combobox"
                                    className={cn("w-full justify-between", !field.value && "text-muted-foreground")}
                                  >
                                    {field.value
                                      ? campaigns.find((c) => Number(c.id) === field.value)?.attributes.name
                                      : "Seleccionar Campaña"}
                                    <ChevronsUpDown className="opacity-50" />
                                  </Button>
                                </FormControl>
                              </PopoverTrigger>
                              <PopoverContent className="w-[220px] p-0">
                                <Command>
                                  <CommandInput placeholder="Buscar campaña..." className="h-9" />
                                  <CommandList>
                                    <CommandEmpty>No se encontraron campañas.</CommandEmpty>
                                    <CommandGroup>
                                      {campaigns.map((campaign) => (
                                        <CommandItem
                                          value={campaign.attributes.name}
                                          key={campaign.id}
                                          onSelect={() => form.setValue("campaign_id", Number(campaign.id))}
                                        >
                                          {campaign.attributes.name}
                                          <Check
                                            className={cn(
                                              "ml-auto",
                                              Number(campaign.id) === field.value ? "opacity-100" : "opacity-0"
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

                      <FormField
                        control={form.control}
                        name="date"
                        render={({ field }) => (
                          <FormItem className="flex flex-col">
                            <FormLabel>Fecha</FormLabel>
                            <Popover>
                              <PopoverTrigger asChild>
                                <FormControl>
                                  <Button
                                    variant="outline"
                                    className={cn(
                                      "w-full pl-3 text-left font-normal",
                                      !field.value && "text-muted-foreground"
                                    )}
                                  >
                                    {field.value
                                      ? format(field.value, "yyyy-MM-dd")
                                      : <span>Seleccionar fecha</span>}
                                    <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                  </Button>
                                </FormControl>
                              </PopoverTrigger>
                              <PopoverContent className="w-auto p-0" align="start">
                                <Calendar
                                  mode="single"
                                  selected={field.value}
                                  onSelect={field.onChange}
                                  captionLayout="dropdown"
                                />
                              </PopoverContent>
                            </Popover>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="mt-3 border border-gray-200 rounded-md p-2">
                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <FormField
                          control={form.control}
                          name="donor"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Donante</FormLabel>
                              <FormControl>
                                <Input placeholder="Nombre del donante" {...field} />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="member_id"
                          render={({ field }) => (
                            <FormItem className="flex flex-col justify-between">
                              <FormLabel>Miembro</FormLabel>
                              <Popover>
                                <PopoverTrigger asChild>
                                  <FormControl>
                                    <Button
                                      variant="outline"
                                      role="combobox"
                                      className={cn("w-full justify-between", !field.value && "text-muted-foreground")}
                                    >
                                      {field.value
                                        ? members.find((m) => Number(m.id) === field.value)?.attributes.name
                                        : "Seleccionar Miembro"}
                                      <ChevronsUpDown className="opacity-50" />
                                    </Button>
                                  </FormControl>
                                </PopoverTrigger>
                                <PopoverContent className="w-[220px] p-0">
                                  <Command>
                                    <CommandInput placeholder="Buscar miembro..." className="h-9" />
                                    <CommandList>
                                      <CommandEmpty>No se encontraron miembros.</CommandEmpty>
                                      <CommandGroup>
                                        {members.map((member) => (
                                          <CommandItem
                                            value={member.attributes.name}
                                            key={member.id}
                                            onSelect={() => form.setValue("member_id", Number(member.id))}
                                          >
                                            <span
                                              className="w-3 h-3 rounded-full mr-2"
                                              style={{ backgroundColor: member.attributes.color }}
                                            />
                                            {member.attributes.name}
                                            <Check
                                              className={cn(
                                                "ml-auto",
                                                Number(member.id) === field.value ? "opacity-100" : "opacity-0"
                                              )}
                                            />
                                          </CommandItem>
                                        ))}
                                      </CommandGroup>
                                    </CommandList>
                                  </Command>
                                </PopoverContent>
                              </Popover>
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="mt-3 text-sm bg-yellow-100 rounded-md p-2 text-yellow-950">
                        Ingrese el nombre del donante o seleccione un miembro del sistema.
                      </div>
                    </div>

                    <div className="mt-2">
                      <FormField
                        control={form.control}
                        name="amount"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Monto</FormLabel>
                            <FormControl>
                              <Input type="number" placeholder="0.00" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="mt-2">
                      <FormField
                        control={form.control}
                        name="type"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Tipo de donación</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Seleccionar tipo" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="anonymous">Anónimo</SelectItem>
                                <SelectItem value="identified">Identificado</SelectItem>
                                <SelectItem value="member">Miembro</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="mt-2">
                      <FormField
                        control={form.control}
                        name="note"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Nota</FormLabel>
                            <FormControl>
                              <Textarea {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <DialogFooter className="mt-5">
                      <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                        Cancelar
                      </Button>
                      <Button type="submit" className="ml-2" disabled={form.formState.isSubmitting}>
                        {form.formState.isSubmitting
                          ? "Guardando..."
                          : selectedDonation
                            ? "Actualizar Donativo"
                            : "Crear Donativo"}
                      </Button>
                    </DialogFooter>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </PermissionGuard>
        }
        enableSelection={false}
        enableSorting={true}
        emptyMessage="No se encontraron donaciones."
        showConfirmOnDelete={true}
      />
    </div>
  )
}
