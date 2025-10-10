"use client"

import AuthLayout from "@/components/auth/layout";
import {CheckCheckIcon, SendIcon} from 'lucide-react'

import {zodResolver} from '@hookform/resolvers/zod'
import {useForm} from 'react-hook-form'
import {toast} from 'sonner'
import {z} from 'zod'

import {Alert, AlertTitle} from '@/components/ui/alert'
import {Button} from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from '@/components/ui/form'
import {Input} from "@/components/ui/input";
import {cn} from "@/lib/utils";

const FormSchema = z.object({
  email: z.string().min(1, 'El correo es requerido').email({message: 'Por favor ingrese un correo válido'})
})
export default function ForgotPasswordPage() {
  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {email: ''}
  })

  const onSubmit = () => {
    toast.custom(() => (
      <div className="p-1">
        <Alert className='border-green-600 text-green-600 dark:border-green-400 dark:text-green-400'>
          <CheckCheckIcon/>
          <AlertTitle>Reset password link sent to your email</AlertTitle>
        </Alert>
      </div>
    ))
  }

  return (
    <AuthLayout title="Restablecer su Contraseña">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className='w-full max-w-xs space-y-6'>
          <FormField
            control={form.control}
            name='email'
            render={({field}) => (
              <FormItem>
                <FormLabel>Restablecer su contraseña</FormLabel>
                <FormControl>
                  <Input
                    placeholder='Email address'
                    className={cn(`${form.formState.errors.email ? 'border-red-500' : ''}`)}
                    {...field} />
                </FormControl>
                <FormDescription>Introduzca su dirección de correo electrónico para recibir un enlace de
                  restablecimiento.</FormDescription>
                <FormMessage/>
              </FormItem>
            )}
          />
          <Button className="w-full" type='submit'>
            <span>Enviar enlace</span>
            <SendIcon className='ml-1 h-4 w-4'/>
          </Button>
        </form>
      </Form>
    </AuthLayout>
  )
}