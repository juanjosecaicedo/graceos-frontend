"use client"

import AuthLayout from "@/components/auth/layout";
import {z} from "zod";
import {useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage} from "@/components/ui/form";
import {Input} from "@/components/ui/input";
import {cn} from "@/lib/utils";
import {Button} from "@/components/ui/button";
import {SaveIcon} from "lucide-react";
import PasswordField from "@/components/forms/PasswordField";

const FormSchema = z.object({
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
  passwordConfirm: z.string().min(6, 'La confirmación de contraseña debe tener al menos 6 caracteres')
}).refine((data) => data.password === data.passwordConfirm, {
  message: 'Las contraseñas no coinciden',
  path: ['passwordConfirm']
})
export default function ResetPasswordPage() {
  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {password: '', passwordConfirm: ''}
  })

  const onSubmit = async () => {
  }

  return (
    <AuthLayout title="Cambiar Contraseña">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className='w-full max-w-xs space-y-6'>
          <PasswordField control={form.control} name='password' label='Contraseña' />
          <PasswordField control={form.control} name='passwordConfirm' label='Confirmar Contraseña' />
          <Button className="w-full" type='submit'>
            <span>Guardar contraseña</span>
            <SaveIcon className='ml-1 h-4 w-4'/>
          </Button>
        </form>
      </Form>
    </AuthLayout>
  )
}