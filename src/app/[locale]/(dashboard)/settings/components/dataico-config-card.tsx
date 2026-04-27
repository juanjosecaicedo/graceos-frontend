"use client"

import { UseFormReturn } from "react-hook-form"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { FinanceFormData } from "../schemas"

interface DataicoConfigCardProps {
  form: UseFormReturn<FinanceFormData>
}

export function DataicoConfigCard({ form }: DataicoConfigCardProps) {
  return (
    <Card className="border-blue-200 bg-blue-50/50">
      <CardHeader>
        <CardTitle className="text-base">Configuración de Dataico</CardTitle>
        <CardDescription>Complete los datos de su cuenta Dataico</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <FormField
          control={form.control}
          name="finance_dataico_config.account_id"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Account ID *</FormLabel>
              <FormControl>
                <Input placeholder="Ingrese su Account ID de Dataico" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="finance_dataico_config.auth_token"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Auth Token *</FormLabel>
              <FormControl>
                <Input type="password" placeholder="Ingrese su Auth Token de Dataico" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="finance_dataico_config.user_email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email de Usuario *</FormLabel>
              <FormControl>
                <Input type="email" placeholder="email@ejemplo.com" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </CardContent>
    </Card>
  )
}
