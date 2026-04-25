"use client"

import { UseFormReturn } from "react-hook-form"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { FinanceFormData, SiigoMetadata } from "../schemas"

interface SiigoConfigCardProps {
  form: UseFormReturn<FinanceFormData>
  metadata: SiigoMetadata
  loadingMetadata: boolean
  onLoadMetadata: () => void
  onLoadPaymentTypes: (documentId: number) => Promise<void>
}

export function SiigoConfigCard({
  form,
  metadata,
  loadingMetadata,
  onLoadMetadata,
  onLoadPaymentTypes,
}: SiigoConfigCardProps) {
  const username = form.watch('finance_siigo_config.username')
  const accessKey = form.watch('finance_siigo_config.access_key')
  const hasMetadata = metadata.documentTypes.length > 0

  return (
    <Card className="border-blue-200 bg-blue-50/50">
      <CardHeader>
        <CardTitle className="text-base">Configuración de Siigo</CardTitle>
        <CardDescription>Complete los datos de su cuenta Siigo</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <FormField
            control={form.control}
            name="finance_siigo_config.username"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Usuario *</FormLabel>
                <FormControl>
                  <Input placeholder="Ingrese su Usuario de Siigo" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="finance_siigo_config.access_key"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Clave de Acceso *</FormLabel>
                <FormControl>
                  <Input type="password" placeholder="Ingrese su Clave de Acceso de Siigo" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="flex justify-end">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onLoadMetadata}
            disabled={loadingMetadata || !username || !accessKey}
          >
            {loadingMetadata ? "Cargando..." : "Cargar opciones de Siigo"}
          </Button>
        </div>

        {hasMetadata && (
          <>
            <Separator />
            <div className="space-y-6">
              <SiigoCostCenterField form={form} metadata={metadata} />
              <SiigoSalesSection form={form} metadata={metadata} onLoadPaymentTypes={onLoadPaymentTypes} />
              <SiigoPurchasesSection form={form} metadata={metadata} onLoadPaymentTypes={onLoadPaymentTypes} />
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}

interface SiigoSectionProps {
  form: UseFormReturn<FinanceFormData>
  metadata: SiigoMetadata
  onLoadPaymentTypes: (documentId: number) => Promise<void>
}

function SiigoCostCenterField({ form, metadata }: { form: UseFormReturn<FinanceFormData>; metadata: SiigoMetadata }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 mt-2">
      <FormField
        control={form.control}
        name="finance_siigo_config.cost_center_id"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Centro de Costo (General)</FormLabel>
            <Select onValueChange={(val) => field.onChange(parseInt(val))} value={field.value?.toString()}>
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccione Centro de Costo" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {metadata.costCenters.map(cc => (
                  <SelectItem key={cc.id} value={cc.id.toString()}>
                    {cc.name} ({cc.id})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  )
}

function SiigoSalesSection({ form, metadata, onLoadPaymentTypes }: SiigoSectionProps) {
  return (
    <div className="space-y-4 pt-2">
      <h3 className="text-sm font-semibold text-blue-800 border-b border-blue-100 pb-1">
        Configuración para Facturación (Ventas)
      </h3>
      <div className="grid gap-4 md:grid-cols-3">
        <FormField
          control={form.control}
          name="finance_siigo_config.invoice_document_id"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Doc. Facturas (Ventas)</FormLabel>
              <Select
                onValueChange={(val) => {
                  field.onChange(parseInt(val))
                  onLoadPaymentTypes(parseInt(val))
                }}
                value={field.value?.toString()}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Doc. Facturas" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {metadata.documentTypes.filter(d => d.type === 'FV').map(doc => (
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
        <FormField
          control={form.control}
          name="finance_siigo_config.seller_id"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Vendedor</FormLabel>
              <Select onValueChange={(val) => field.onChange(parseInt(val))} value={field.value?.toString()}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccione Vendedor" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {metadata.users.map(user => (
                    <SelectItem key={user.id} value={user.id.toString()}>
                      {user.first_name} {user.last_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="finance_siigo_config.payment_id"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Método de Pago</FormLabel>
              <Select onValueChange={(val) => field.onChange(parseInt(val))} value={field.value?.toString()}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccione Pago" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {metadata.paymentTypes.map(p => (
                    <SelectItem key={p.id} value={p.id.toString()}>{p.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <FormField
          control={form.control}
          name="finance_siigo_config.tax_id"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Impuesto por Defecto (Ventas)</FormLabel>
              <Select onValueChange={(val) => field.onChange(parseInt(val))} value={field.value?.toString()}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccione Impuesto" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {metadata.taxes.map(t => (
                    <SelectItem key={t.id} value={t.id.toString()}>
                      {t.name} ({t.percentage}%)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="finance_siigo_config.product_code"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Producto/Servicio (Ventas)</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccione Item" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {metadata.items.map(item => (
                    <SelectItem key={item.code} value={item.code}>
                      {item.name} ({item.code})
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

function SiigoPurchasesSection({ form, metadata, onLoadPaymentTypes }: SiigoSectionProps) {
  return (
    <div className="space-y-4 pt-2">
      <h3 className="text-sm font-semibold text-blue-800 border-b border-blue-100 pb-1">
        Configuración para Gastos (Compras)
      </h3>
      <div className="grid gap-4 md:grid-cols-3">
        <FormField
          control={form.control}
          name="finance_siigo_config.purchase_document_id"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Doc. Facturas (Compras)</FormLabel>
              <Select
                onValueChange={(val) => {
                  field.onChange(parseInt(val))
                  onLoadPaymentTypes(parseInt(val))
                }}
                value={field.value?.toString()}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Doc. Compras" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {metadata.documentTypes.filter(d => d.type === 'FC').map(doc => (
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
        <FormField
          control={form.control}
          name="finance_siigo_config.purchase_seller_id"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Responsable (Compras)</FormLabel>
              <Select onValueChange={(val) => field.onChange(parseInt(val))} value={field.value?.toString()}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccione Responsable" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {metadata.users.map(user => (
                    <SelectItem key={user.id} value={user.id.toString()}>
                      {user.first_name} {user.last_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="finance_siigo_config.purchase_payment_id"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Método de Pago (Compras)</FormLabel>
              <Select onValueChange={(val) => field.onChange(parseInt(val))} value={field.value?.toString()}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccione Pago" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {metadata.paymentTypes.map(p => (
                    <SelectItem key={p.id} value={p.id.toString()}>{p.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <FormField
          control={form.control}
          name="finance_siigo_config.purchase_tax_id"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Impuesto por Defecto (Compras)</FormLabel>
              <Select onValueChange={(val) => field.onChange(parseInt(val))} value={field.value?.toString()}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccione Impuesto" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {metadata.taxes.map(t => (
                    <SelectItem key={t.id} value={t.id.toString()}>
                      {t.name} ({t.percentage}%)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="finance_siigo_config.purchase_product_code"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Producto/Servicio (Compras)</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccione Item" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {metadata.items.map(item => (
                    <SelectItem key={item.code} value={item.code}>
                      {item.name} ({item.code})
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
