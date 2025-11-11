"use client"

import { useFormContext } from "react-hook-form"
import { FormField, FormItem, FormLabel, FormControl, FormMessage, FormDescription } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { type ChurchConfigFormValues } from "@/modules/churches/validations/churcheValidation"

export default function GeneralFinancialForm() {
  const form = useFormContext<ChurchConfigFormValues>()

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

      <FormField
        control={form.control}
        name={"general.member_id_prefix" as any}
        render={({ field }) => (
          <FormItem>
            <FormLabel>Prefijo de ID de miembros</FormLabel>
            <FormControl>
              <Input placeholder="MEM-" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  )
}
