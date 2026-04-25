"use client"

import { UseFormReturn } from "react-hook-form"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { DollarSign } from "lucide-react"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { FinanceFormData, SiigoMetadata } from "../schemas"
import { DataicoConfigCard } from "./dataico-config-card"
import { SiigoConfigCard } from "./siigo-config-card"

// Hoisted to module level — rendering-hoist-jsx
const FINANCE_SOFTWARE_OPTIONS = [
  { label: 'Dataico', value: 'dataico', imageUrl: "https://app.dataico.com/svg/dataico-logo.svg" },
  { label: 'Siigo', value: 'siigo', imageUrl: "https://www.siigo.com/_next/static/media/logo-slogan.0859d43c.webp" },
]

const CURRENCY_OPTIONS = [
  { value: 'COP', label: 'Peso Colombiano (COP)' },
  { value: 'USD', label: 'Dólar Americano (USD)' },
  { value: 'MXN', label: 'Peso Mexicano (MXN)' },
  { value: 'EUR', label: 'Euro (EUR)' },
]

interface FinanceSettingsTabProps {
  form: UseFormReturn<FinanceFormData>
  onSubmit: (data: FinanceFormData) => Promise<void>
  siigoMetadata: SiigoMetadata
  loadingSiigoMetadata: boolean
  onLoadSiigoMetadata: () => void
  onLoadSiigoPaymentTypes: (documentId: number) => Promise<void>
}

export function FinanceSettingsTab({
  form,
  onSubmit,
  siigoMetadata,
  loadingSiigoMetadata,
  onLoadSiigoMetadata,
  onLoadSiigoPaymentTypes,
}: FinanceSettingsTabProps) {
  const billingSoftware = form.watch('finance_billing_software')

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <DollarSign className="h-5 w-5" />
          <span>Configuración Financiera</span>
        </CardTitle>
        <CardDescription>Configura las opciones financieras y de donación</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                name="finance_currency"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Moneda</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Seleccionar Moneda" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {CURRENCY_OPTIONS.map(({ value, label }) => (
                          <SelectItem key={value} value={value}>{label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="finance_tithe_percentage"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Porcentaje de Diezmo Sugerido (%)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="0"
                        max="100"
                        {...field}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Separator />

            <FormField
              control={form.control}
              name="finance_enable_online_donations"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <FormLabel>Habilitar Donaciones en Línea</FormLabel>
                    <p className="text-sm text-muted-foreground">
                      Permitir que los miembros realicen donaciones a través del sistema
                    </p>
                  </div>
                  <FormControl>
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                </FormItem>
              )}
            />

            <Separator />
            <h2>Configuracion de facturación</h2>

            <FormField
              control={form.control}
              name="finance_billing_software"
              render={({ field }) => (
                <FormItem>
                  <div className="space-y-0.5">
                    <FormLabel>Software de Facturación</FormLabel>
                  </div>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Seleccionar Software" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {FINANCE_SOFTWARE_OPTIONS.map(option => (
                        <SelectItem key={option.value} value={option.value}>
                          <img width={25} src={option.imageUrl} alt={option.label} className="h-4 w-4" />{' '}
                          <span>{option.label}</span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                  <FormDescription>
                    Seleccione el software de facturación que desea utilizar
                  </FormDescription>
                </FormItem>
              )}
            />

            {billingSoftware === 'dataico' && <DataicoConfigCard form={form} />}

            {billingSoftware === 'siigo' && (
              <SiigoConfigCard
                form={form}
                metadata={siigoMetadata}
                loadingMetadata={loadingSiigoMetadata}
                onLoadMetadata={onLoadSiigoMetadata}
                onLoadPaymentTypes={onLoadSiigoPaymentTypes}
              />
            )}

            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? "Guardando..." : "Guardar Configuración"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}
