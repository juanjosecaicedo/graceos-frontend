"use client";

import {Form, FormControl, FormField, FormItem, FormLabel, FormMessage} from "@/components/ui/form";
import {zodResolver} from "@hookform/resolvers/zod";
import {useForm} from "react-hook-form";
import {z} from "zod";
import {Input} from "@/components/ui/input";
import {Button} from "@/components/ui/button";
import {SettingApi} from "@/lib/setting-api";
import {useToast} from "@/hooks/use-toast"
import {useEffect} from "react";

const smtpSchema = z.object({
  smtp_host: z.string().min(1, "El host es obligatorio"),
  smtp_port: z.coerce.number().min(1, "El puerto es obligatorio"),
  smtp_user: z.string().min(1, "El usuario es obligatorio"),
  smtp_password: z.string().min(1, "La contraseña es obligatoria"),
  //encryption: z.enum(["none", "ssl", "tls"]),
  smtp_from_email: z.string().email("Correo inválido"),
  smtp_from_name: z.string().min(1, "El nombre es obligatorio"),
})

export type SmtpFormValues = z.infer<typeof smtpSchema>

export default function SmtpForm() {
  const {toast} = useToast()

  const form = useForm<SmtpFormValues>({
    resolver: zodResolver(smtpSchema),
    defaultValues: {
      smtp_host: "",
      smtp_port: 587,
      smtp_user: "",
      smtp_password: "",
      smtp_from_email: "",
      smtp_from_name: "",
    },
  })

  const onSubmit = async (data: SmtpFormValues) => {
    try {
      const result = await SettingApi.setMultiple(data)
      if (result.success) {
        toast({
          title: "Configuración guardada",
          description: "La configuración SMTP ha sido guardada correctamente.",
        })
      } else {
        throw new Error('Failed to save')
      }
    } catch (e) {
      toast({
        title: "Error",
        description: e instanceof Error ? e.message : "Error al guardar la configuración",
        variant: "destructive"
      })
    }
    // Aquí puedes hacer un fetch a tu endpoint para guardar la configuración
  }

  const loadConfig = async () => {
    const churchKeys = [
      'smtp_host',
      'smtp_port',
      'smtp_secure',
      'smtp_user',
      'smtp_password',
      'smtp_from_email',
      'smtp_from_name'
    ]
    const smtpConfig = await SettingApi.getMultiple(churchKeys)
    form.reset(smtpConfig.data)
  }
  useEffect(() => {
    loadConfig()
  }, [])


  return (
    <Form {...form}>
      <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
        <FormField
          control={form.control}
          name="smtp_host"
          render={({field}) => (
            <FormItem>
              <FormLabel>Servidor SMTP</FormLabel>
              <FormControl>
                <Input placeholder="smtp.gmail.com" {...field} />
              </FormControl>
              <FormMessage/>
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="smtp_port"
          render={({field}) => (
            <FormItem>
              <FormLabel>Puerto</FormLabel>
              <FormControl>
                <Input type="number" placeholder="587" {...field} />
              </FormControl>
              <FormMessage/>
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="smtp_user"
          render={({field}) => (
            <FormItem>
              <FormLabel>Usuario</FormLabel>
              <FormControl>
                <Input placeholder="ejemplo@dominio.com" {...field} />
              </FormControl>
              <FormMessage/>
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="smtp_password"
          render={({field}) => (
            <FormItem>
              <FormLabel>Contraseña</FormLabel>
              <FormControl>
                <Input type="password" placeholder="••••••••" {...field} />
              </FormControl>
              <FormMessage/>
            </FormItem>
          )}
        />

        {/*<FormField
          control={form.control}
          name="encryption"
          render={({field}) => (
            <FormItem>
              <FormLabel>Cifrado</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona un tipo"/>
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="none">Sin cifrado</SelectItem>
                  <SelectItem value="ssl">SSL</SelectItem>
                  <SelectItem value="tls">TLS</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage/>
            </FormItem>
          )}
        />*/}

        <FormField
          control={form.control}
          name="smtp_from_email"
          render={({field}) => (
            <FormItem>
              <FormLabel>Correo remitente</FormLabel>
              <FormControl>
                <Input placeholder="no-reply@tuapp.com" {...field} />
              </FormControl>
              <FormMessage/>
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="smtp_from_name"
          render={({field}) => (
            <FormItem>
              <FormLabel>Nombre remitente</FormLabel>
              <FormControl>
                <Input placeholder="no-reply" {...field} />
              </FormControl>
              <FormMessage/>
            </FormItem>
          )}
        />

        <Button type="submit" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? "Guardando..." : "Guardar Configuración"}
        </Button>
      </form>
    </Form>
  )
}