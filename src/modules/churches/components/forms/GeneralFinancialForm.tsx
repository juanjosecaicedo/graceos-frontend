"use client"

import { useEffect, useState } from "react"
import { useFormContext } from "react-hook-form"
import { FormField, FormItem, FormLabel, FormControl, FormMessage, FormDescription } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { type ChurchConfigFormValues } from "@/modules/churches/validations/churcheValidation"
import { SettingApi } from "@/lib/setting-api"

export default function GeneralFinancialForm() {
  const form = useFormContext<ChurchConfigFormValues>()
  const [siigoMetadata, setSiigoMetadata] = useState<{
    documentTypes: any[];
    costCenters: any[];
  }>({
    documentTypes: [],
    costCenters: [],
  });
  const [loadingSiigoMetadata, setLoadingSiigoMetadata] = useState(false);

  useEffect(() => {
    const fetchSiigoMetadata = async () => {
      try {
        setLoadingSiigoMetadata(true);
        const metadata = await SettingApi.getSiigoMetadata();
        setSiigoMetadata({
          documentTypes: metadata.documentTypes || [],
          costCenters: metadata.costCenters || [],
        });
      } catch (error) {
        console.error('Error fetching Siigo metadata in DialogConfig', error);
      } finally {
        setLoadingSiigoMetadata(false);
      }
    };
    fetchSiigoMetadata();
  }, []);

  return (
    <div className="space-y-4 w-full">
      <FormField
        control={form.control}
        name={"general.church_website_url" as any}
        render={({ field }) => (
          <FormItem>
            <FormLabel>Sitio web de la iglesia</FormLabel>
            <FormControl>
              <Input placeholder="https://ejemplo.org" {...field} />
            </FormControl>
            <FormDescription>URL pública del sitio web.</FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name={"general.default_currency" as any}
        render={({ field }) => (
          <FormItem>
            <FormLabel>Moneda predeterminada</FormLabel>
            <FormControl>
              <Input placeholder="USD / COP" {...field} />
            </FormControl>
            <FormDescription>Se usará en los registros de donaciones.</FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name={"general.online_donation_link" as any}
        render={({ field }) => (
          <FormItem>
            <FormLabel>Enlace de donación en línea</FormLabel>
            <FormControl>
              <Input placeholder="https://donar.ejemplo.org" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <Separator className="my-6" />
      <h3 className="text-lg font-medium leading-none mb-4">Configuración de facturación (Siigo)</h3>

      <div className="grid gap-4 md:grid-cols-2">
        <FormField
          control={form.control}
          name={"general.siigo_cost_center_id" as any}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Centro de Costo</FormLabel>
              <Select onValueChange={(val) => field.onChange(val)} value={field.value?.toString() || ""}>
                <FormControl>
                  <SelectTrigger disabled={loadingSiigoMetadata}>
                    <SelectValue placeholder={loadingSiigoMetadata ? "Cargando..." : "Seleccione Centro de Costo"} />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {siigoMetadata.costCenters.map(cc => (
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
          name={"general.siigo_voucher_document_id" as any}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Doc. Ingresos (Recibos)</FormLabel>
              <Select onValueChange={(val) => field.onChange(val)} value={field.value?.toString() || ""}>
                <FormControl>
                  <SelectTrigger disabled={loadingSiigoMetadata}>
                    <SelectValue placeholder={loadingSiigoMetadata ? "Cargando..." : "Doc. Ingresos"} />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {siigoMetadata.documentTypes.filter(d => d.type === 'RC').map(doc => (
                    <SelectItem key={doc.id} value={doc.id.toString()}>
                      {doc.name} ({doc.id})
                    </SelectItem>
                  ))}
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
