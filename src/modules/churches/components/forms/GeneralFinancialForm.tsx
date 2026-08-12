"use client"

import { useFormContext, type Path } from "react-hook-form"
import { FormField, FormItem, FormLabel, FormControl, FormMessage, FormDescription } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { type ChurchConfigFormValues } from "@/modules/churches/validations/churcheValidation"
import { CurrencySelectField } from "@/components/forms/CurrencySelectField"
import { useCostCenters } from "@/hooks/queries/useCostCenters"
import { PhoneInput } from "@/components/ui/phone-input"
import { Rss } from "lucide-react"
import { Checkbox } from "@/components/ui/checkbox"
import { Switch } from "@/components/ui/switch"

export default function GeneralFinancialForm() {
  const form = useFormContext<ChurchConfigFormValues>()
  const { data: costCenters = [], isLoading: loadingCostCenters } = useCostCenters()

  return (
    <div className="space-y-4 w-full">
      <FormField
        control={form.control}
        name={"general.website_url" as Path<ChurchConfigFormValues>}
        render={({ field }) => (
          <FormItem>
            <FormLabel>Sitio web de la iglesia</FormLabel>
            <FormControl>
              <Input placeholder="https://ejemplo.org" {...field} value={(field.value as string) ?? ""} />
            </FormControl>
            <FormDescription>URL pública del sitio web.</FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <div className="b-1 border border-slate-200 p-4 space-y-4">
        <div className="flex items-center gap-2"><Rss className="w-4 h-4 text-primary" /> <p className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Redes sociales</p> </div>
        <FormField
          control={form.control}
          name={"general.facebook_url" as Path<ChurchConfigFormValues>}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Facebook</FormLabel>
              <FormControl>
                <Input type="url" placeholder="https://facebook.com" {...field} value={(field.value as string) ?? ""} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name={"general.instagram_url" as Path<ChurchConfigFormValues>}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Instagram</FormLabel>
              <FormControl>
                <Input type="url" placeholder="https://instagram.com" {...field} value={(field.value as string) ?? ""} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name={"general.tiktok_url" as Path<ChurchConfigFormValues>}
          render={({ field }) => (
            <FormItem>
              <FormLabel>TikTok</FormLabel>
              <FormControl>
                <Input type="url" placeholder="https://tiktok.com" {...field} value={(field.value as string) ?? ""} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name={"general.youtube_url" as Path<ChurchConfigFormValues>}
          render={({ field }) => (
            <FormItem>
              <FormLabel>YouTube</FormLabel>
              <FormControl>
                <Input type="url" placeholder="https://youtube.com" {...field} value={(field.value as string) ?? ""} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

      </div>

      <FormField
        control={form.control}
        name="general.enable_external_events_visibility"
        render={({ field }) => (
          <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
            <FormControl>
              {/* <Checkbox
                checked={field.value}
                onCheckedChange={field.onChange}
              /> */}
              <Switch
                checked={field.value}
                onCheckedChange={field.onChange}
              />
            </FormControl>
            <div className="space-y-1 leading-none">
              <FormLabel>
                Visibilidad de eventos en apps externas
              </FormLabel>
              <FormDescription>
                Permite mostrar los eventos y servicios de la iglesia en la aplicación móvil y otras plataformas externas para la inscripción y asistencia de los usuarios.
              </FormDescription>
            </div>
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name={"general.phone" as Path<ChurchConfigFormValues>}
        render={({ field }) => (
          <FormItem>
            <FormLabel>Teléfono de contacto</FormLabel>
            <FormControl>
              <PhoneInput
                placeholder="+57 300 000 0000"
                value={(field.value as string) ?? ''}
                onChange={field.onChange}
                defaultCountry="CO"
              />
            </FormControl>
            <FormDescription>Número de teléfono principal de la iglesia.</FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <CurrencySelectField
        control={form.control}
        name={"general.currency" as Path<ChurchConfigFormValues>}
        description="Se usará en los registros de donaciones."
      />

      <Separator className="my-6" />
      <h3 className="text-lg font-medium leading-none mb-4">Configuración de facturación (Siigo)</h3>

      <div className="grid gap-4 md:grid-cols-2">
        <FormField
          control={form.control}
          name={"general.cost_center" as Path<ChurchConfigFormValues>}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Centro de Costo</FormLabel>
              <Select onValueChange={(val) => field.onChange(val)} value={field.value?.toString() || ""}>
                <FormControl>
                  <SelectTrigger disabled={loadingCostCenters}>
                    <SelectValue placeholder={loadingCostCenters ? "Cargando..." : "Seleccione Centro de Costo"} />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {costCenters.map(cc => (
                    <SelectItem key={cc.id} value={cc.id.toString()}>
                      {cc.name} ({cc.code})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
              <FormDescription>
                Centro de costo para las facturas y recibos de esta iglesia.
              </FormDescription>
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name={"general.income_document" as Path<ChurchConfigFormValues>}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Doc. Ingresos (Recibos)</FormLabel>
              <Select onValueChange={(val) => field.onChange(val)} value={field.value?.toString() || ""}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Doc. Ingresos" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
    </div>
  )
}
